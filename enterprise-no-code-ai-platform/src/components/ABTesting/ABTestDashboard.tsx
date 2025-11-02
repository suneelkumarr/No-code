import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { 
  TrendingUp, 
  Users, 
  BarChart3, 
  Settings, 
  Plus, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Zap,
  Brain,
  Activity,
  Library
} from 'lucide-react';
import { ExperimentList } from './ExperimentList';
import { ExperimentCreator } from './ExperimentCreator';
import { ExperimentMonitor } from './ExperimentMonitor';
import { ExperimentAnalysis } from './ExperimentAnalysis';
import { ExperimentAlerts } from './ExperimentAlerts';
import { RealTimeMonitor } from './RealTimeMonitor';
import { BanditVisualization } from './BanditVisualization';
import { ExperimentReport } from './ExperimentReport';
import { AdvancedAnalysis } from './AdvancedAnalysis';
import { ExperimentTemplates } from './ExperimentTemplates';
import { ABTestStore } from '../../stores/abTestStore';
import { Experiment, ExperimentAlert, RealTimeMetrics, ABTestDashboardState } from '../../types/abTesting';

interface ABTestDashboardProps {
  projectId?: string;
  className?: string;
}

export const ABTestDashboard: React.FC<ABTestDashboardProps> = ({ 
  projectId, 
  className = '' 
}) => {
  const [dashboardState, setDashboardState] = useState<ABTestDashboardState>({
    experiments: {
      experiments: [],
      filteredExperiments: [],
      filters: {},
      isLoading: false,
      error: null,
      selectedExperiment: null,
    },
    activeExperiment: null,
    realTimeMetrics: null,
    alerts: [],
    insights: [],
    statisticalAnalysis: {},
    isLoading: false,
    error: null,
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);

  // Store
  const abTestStore = ABTestStore.getInstance();

  useEffect(() => {
    loadDashboardData();
    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [projectId]);

  useEffect(() => {
    if (dashboardState.activeExperiment?.status === 'running') {
      // Set up real-time updates for running experiments
      const interval = setInterval(() => {
        updateRealTimeMetrics(dashboardState.activeExperiment?.id);
      }, 30000); // Update every 30 seconds

      setRefreshInterval(interval);
      return () => clearInterval(interval);
    }
  }, [dashboardState.activeExperiment?.id, dashboardState.activeExperiment?.status]);

  const loadDashboardData = async () => {
    setDashboardState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // Load experiments
      const experimentsResult = await abTestStore.getExperiments(projectId);
      if (experimentsResult.success) {
        const experiments = experimentsResult.data || [];
        const runningExperiments = experiments.filter(e => e.status === 'running');
        const activeExperiment = runningExperiments[0] || null;

        setDashboardState(prev => ({
          ...prev,
          experiments: {
            ...prev.experiments,
            experiments,
            filteredExperiments: experiments,
            isLoading: false,
          },
          activeExperiment,
        }));

        if (activeExperiment) {
          await loadExperimentData(activeExperiment.id);
        }
      } else {
        throw new Error(experimentsResult.error || 'Failed to load experiments');
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setDashboardState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message,
      }));
    }
  };

  const loadExperimentData = async (experimentId: string) => {
    try {
      // Load real-time metrics
      const metricsResult = await abTestStore.getRealTimeMetrics(experimentId);
      if (metricsResult.success && metricsResult.data) {
        setDashboardState(prev => ({
          ...prev,
          realTimeMetrics: metricsResult.data,
        }));
      }

      // Load alerts
      const alertsResult = await abTestStore.getAlerts(experimentId);
      if (alertsResult.success && alertsResult.data) {
        setDashboardState(prev => ({
          ...prev,
          alerts: alertsResult.data.filter((alert: ExperimentAlert) => !alert.isResolved),
        }));
      }

      // Load insights
      const insightsResult = await abTestStore.generateInsights(experimentId);
      if (insightsResult.success && insightsResult.data) {
        setDashboardState(prev => ({
          ...prev,
          insights: insightsResult.data,
        }));
      }
    } catch (error) {
      console.error('Failed to load experiment data:', error);
    }
  };

  const updateRealTimeMetrics = async (experimentId?: string) => {
    if (!experimentId) return;
    
    try {
      const metricsResult = await abTestStore.getRealTimeMetrics(experimentId);
      if (metricsResult.success && metricsResult.data) {
        setDashboardState(prev => ({
          ...prev,
          realTimeMetrics: metricsResult.data,
        }));
      }
    } catch (error) {
      console.error('Failed to update real-time metrics:', error);
    }
  };

  const handleExperimentSelect = (experiment: Experiment) => {
    setDashboardState(prev => ({
      ...prev,
      activeExperiment: experiment,
    }));
    loadExperimentData(experiment.id);
    setActiveTab('monitor');
  };

  const handleExperimentCreated = (experiment: Experiment) => {
    setDashboardState(prev => ({
      ...prev,
      experiments: {
        ...prev.experiments,
        experiments: [...prev.experiments.experiments, experiment],
        filteredExperiments: [...prev.experiments.filteredExperiments, experiment],
      },
      activeExperiment: experiment,
    }));
    setShowCreateModal(false);
    loadExperimentData(experiment.id);
  };

  const handleStatusChange = async (experimentId: string, newStatus: Experiment['status']) => {
    try {
      const result = await abTestStore.updateExperiment(experimentId, { status: newStatus });
      if (result.success) {
        setDashboardState(prev => ({
          ...prev,
          experiments: {
            ...prev.experiments,
            experiments: prev.experiments.experiments.map(exp => 
              exp.id === experimentId ? { ...exp, status: newStatus } : exp
            ),
            filteredExperiments: prev.experiments.filteredExperiments.map(exp => 
              exp.id === experimentId ? { ...exp, status: newStatus } : exp
            ),
          },
          activeExperiment: prev.activeExperiment?.id === experimentId 
            ? { ...prev.activeExperiment, status: newStatus }
            : prev.activeExperiment,
        }));
      }
    } catch (error) {
      console.error('Failed to update experiment status:', error);
    }
  };

  const getStatusIcon = (status: Experiment['status']) => {
    switch (status) {
      case 'running':
        return <Activity className="h-4 w-4 text-green-600" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'paused':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'draft':
        return <Settings className="h-4 w-4 text-gray-600" />;
      case 'stopped':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Settings className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: Experiment['status']) => {
    switch (status) {
      case 'running':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'stopped':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getExperimentTypeIcon = (type: Experiment['experimentType']) => {
    switch (type) {
      case 'ab_test':
        return <BarChart3 className="h-4 w-4" />;
      case 'multi_variant':
        return <Target className="h-4 w-4" />;
      case 'bandit':
        return <Brain className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getAllocationStrategyIcon = (strategy: string) => {
    switch (strategy) {
      case 'adaptive':
      case 'thompson':
        return <Brain className="h-4 w-4 text-purple-600" />;
      case 'epsilon_greedy':
        return <Zap className="h-4 w-4 text-yellow-600" />;
      default:
        return <Users className="h-4 w-4 text-blue-600" />;
    }
  };

  // Dashboard metrics
  const totalExperiments = dashboardState.experiments.experiments.length;
  const runningExperiments = dashboardState.experiments.experiments.filter(e => e.status === 'running').length;
  const completedExperiments = dashboardState.experiments.experiments.filter(e => e.status === 'completed').length;
  const totalParticipants = dashboardState.experiments.experiments.reduce((sum, exp) => sum + (exp.totalUsers || 0), 0);
  const activeAlerts = dashboardState.alerts.filter(a => !a.isResolved).length;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">A/B Testing</h1>
          <p className="text-muted-foreground">
            Design, monitor, and analyze experiments to optimize your AI models
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Experiment
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Experiments</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalExperiments}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Running</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{runningExperiments}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{completedExperiments}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalParticipants.toLocaleString()}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alerts</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${activeAlerts > 0 ? 'text-red-600' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${activeAlerts > 0 ? 'text-red-600' : ''}`}>
              {activeAlerts}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Alerts */}
      {activeAlerts > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">Active Alerts</AlertTitle>
          <AlertDescription className="text-red-700">
            {activeAlerts} alert{activeAlerts !== 1 ? 's' : ''} require{activeAlerts === 1 ? 's' : ''} attention
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="experiments" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Experiments
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2">
            <Library className="h-4 w-4" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="monitor" className="gap-2" disabled={!dashboardState.activeExperiment}>
            <Activity className="h-4 w-4" />
            Monitor
          </TabsTrigger>
          <TabsTrigger value="analysis" className="gap-2" disabled={!dashboardState.activeExperiment}>
            <BarChart3 className="h-4 w-4" />
            Analysis
          </TabsTrigger>
          <TabsTrigger value="advanced" className="gap-2" disabled={!dashboardState.activeExperiment}>
            <Brain className="h-4 w-4" />
            Advanced
          </TabsTrigger>
          <TabsTrigger value="alerts" className="gap-2" disabled={dashboardState.alerts.length === 0}>
            <AlertTriangle className="h-4 w-4" />
            Alerts
            {activeAlerts > 0 && (
              <Badge variant="destructive" className="ml-1 h-4 w-4 p-0 text-xs">
                {activeAlerts}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="insights" className="gap-2" disabled={dashboardState.insights.length === 0}>
            <Target className="h-4 w-4" />
            Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Recent Experiments */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Experiments</CardTitle>
                <CardDescription>Latest A/B tests and their status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {dashboardState.experiments.experiments.slice(0, 5).map((experiment) => (
                  <div key={experiment.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {getExperimentTypeIcon(experiment.experimentType)}
                        <span className="font-medium">{experiment.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {getAllocationStrategyIcon(experiment.allocationStrategy.type)}
                        {experiment.allocationStrategy.type.replace('_', ' ')}
                        <span>•</span>
                        {experiment.variantCount || 0} variants
                        <span>•</span>
                        {experiment.totalUsers || 0} users
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(experiment.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(experiment.status)}
                          {experiment.status}
                        </div>
                      </Badge>
                    </div>
                  </div>
                ))}
                {dashboardState.experiments.experiments.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No experiments created yet. Create your first A/B test to get started.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
                <CardDescription>Key metrics from running experiments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {dashboardState.realTimeMetrics?.variants.map((variant) => (
                  <div key={variant.variantId} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{variant.variantName}</span>
                      <Badge variant="outline">
                        {(variant.conversionRate * 100).toFixed(1)}% CVR
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <div className="text-muted-foreground">Sessions</div>
                        <div className="font-medium">{variant.totalSessions}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Users</div>
                        <div className="font-medium">{variant.totalUsers}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Conversions</div>
                        <div className="font-medium">{variant.conversions}</div>
                      </div>
                    </div>
                  </div>
                ))}
                {!dashboardState.realTimeMetrics && (
                  <div className="text-center py-8 text-muted-foreground">
                    No running experiments to display metrics
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="experiments">
          <ExperimentList
            experiments={dashboardState.experiments.experiments}
            filters={dashboardState.experiments.filters}
            onExperimentSelect={handleExperimentSelect}
            onStatusChange={handleStatusChange}
            onRefresh={loadDashboardData}
            isLoading={dashboardState.experiments.isLoading}
          />
        </TabsContent>

        <TabsContent value="templates">
          <ExperimentTemplates
            onTemplateSelect={(template) => {
              // Handle template selection
              console.log('Selected template:', template);
              // Could pre-populate the experiment creator with the template
              setShowCreateModal(true);
            }}
          />
        </TabsContent>

        <TabsContent value="monitor" className="space-y-4">
          {dashboardState.activeExperiment ? (
            <div className="space-y-6">
              <RealTimeMonitor
                experimentId={dashboardState.activeExperiment.id}
                experiment={dashboardState.activeExperiment}
              />
              
              {dashboardState.activeExperiment.experimentType === 'bandit' && (
                <BanditVisualization
                  experimentId={dashboardState.activeExperiment.id}
                  variants={dashboardState.activeExperiment.variantCount ? 
                    Array.from({ length: dashboardState.activeExperiment.variantCount }, (_, i) => ({
                      id: `variant-${i}`,
                      experimentId: dashboardState.activeExperiment.id,
                      name: `Variant ${i + 1}`,
                      displayName: `Variant ${i + 1}`,
                      variantType: i === 0 ? 'control' : 'treatment',
                      modelConfig: {},
                      trafficAllocation: 100 / dashboardState.activeExperiment.variantCount,
                      isActive: true,
                      isControl: i === 0,
                      createdAt: new Date(),
                      updatedAt: new Date()
                    })) : []
                  }
                />
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Active Experiment</h3>
                  <p className="text-muted-foreground mb-4">
                    Select an experiment from the list to monitor its performance
                  </p>
                  <Button onClick={() => setActiveTab('experiments')}>
                    View Experiments
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          {dashboardState.activeExperiment ? (
            <ExperimentAnalysis
              experiment={dashboardState.activeExperiment}
              realTimeMetrics={dashboardState.realTimeMetrics}
              insights={dashboardState.insights}
              onRefresh={() => loadExperimentData(dashboardState.activeExperiment!.id)}
            />
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Active Experiment</h3>
                  <p className="text-muted-foreground mb-4">
                    Select an experiment to view detailed analysis
                  </p>
                  <Button onClick={() => setActiveTab('experiments')}>
                    View Experiments
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          {dashboardState.activeExperiment ? (
            <div className="space-y-6">
              <AdvancedAnalysis
                experimentId={dashboardState.activeExperiment.id}
                variants={dashboardState.activeExperiment.variantCount ? 
                  Array.from({ length: dashboardState.activeExperiment.variantCount }, (_, i) => ({
                    id: `variant-${i}`,
                    experimentId: dashboardState.activeExperiment.id,
                    name: `Variant ${i + 1}`,
                    displayName: `Variant ${i + 1}`,
                    variantType: i === 0 ? 'control' : 'treatment',
                    modelConfig: {},
                    trafficAllocation: 100 / dashboardState.activeExperiment.variantCount,
                    isActive: true,
                    isControl: i === 0,
                    createdAt: new Date(),
                    updatedAt: new Date()
                  })) : []
                }
              />
              
              <ExperimentReport
                experimentId={dashboardState.activeExperiment.id}
              />
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Active Experiment</h3>
                  <p className="text-muted-foreground mb-4">
                    Select an experiment to view advanced analysis and reports
                  </p>
                  <Button onClick={() => setActiveTab('experiments')}>
                    View Experiments
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <ExperimentAlerts
            alerts={dashboardState.alerts}
            onAlertResolve={(alertId) => {
              // Handle alert resolution
              setDashboardState(prev => ({
                ...prev,
                alerts: prev.alerts.filter(alert => alert.id !== alertId),
              }));
            }}
          />
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="space-y-4">
            {dashboardState.insights.map((insight) => (
              <Card key={insight.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {insight.insightType === 'performance' && <TrendingUp className="h-5 w-5 text-green-600" />}
                      {insight.insightType === 'statistical' && <BarChart3 className="h-5 w-5 text-blue-600" />}
                      {insight.insightType === 'operational' && <Settings className="h-5 w-5 text-yellow-600" />}
                      {insight.title}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={insight.priority === 1 ? 'destructive' : insight.priority === 2 ? 'default' : 'secondary'}>
                        Priority {insight.priority}
                      </Badge>
                      {insight.actionRequired && (
                        <Badge variant="outline">Action Required</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{insight.description}</p>
                  {insight.recommendation && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-medium text-blue-900 mb-2">Recommendation</h4>
                      <p className="text-blue-800">{insight.recommendation}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            {dashboardState.insights.length === 0 && (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Insights Available</h3>
                    <p className="text-muted-foreground">
                      Insights will appear here as experiments collect data
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Experiment Creator Modal */}
      {showCreateModal && (
        <ExperimentCreator
          projectId={projectId}
          onClose={() => setShowCreateModal(false)}
          onExperimentCreated={handleExperimentCreated}
        />
      )}
    </div>
  );
};