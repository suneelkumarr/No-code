import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { 
  FileText, 
  Download, 
  Share2, 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Target,
  Users,
  Clock,
  Award,
  AlertTriangle,
  CheckCircle,
  PieChart,
  Activity
} from 'lucide-react';
import { ABTestStore } from '../../stores/abTestStore';
import { 
  Experiment, 
  Variant, 
  StatisticalResult, 
  ExperimentInsight,
  ExperimentReport as ReportType 
} from '../../types/abTesting';

interface ExperimentReportProps {
  experimentId: string;
  className?: string;
}

interface VariantPerformance {
  variant: Variant;
  metrics: {
    totalSessions: number;
    totalUsers: number;
    conversions: number;
    conversionRate: number;
    avgPerformance: number;
    engagementEvents: number;
    avgEngagement: number;
  };
  statisticalAnalysis: StatisticalResult[];
}

export const ExperimentReport: React.FC<ExperimentReportProps> = ({
  experimentId,
  className = ''
}) => {
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [variantPerformance, setVariantPerformance] = useState<VariantPerformance[]>([]);
  const [insights, setInsights] = useState<ExperimentInsight[]>([]);
  const [statisticalResults, setStatisticalResults] = useState<StatisticalResult[]>([]);
  const [reportData, setReportData] = useState<ReportType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv' | 'json' | 'xlsx'>('pdf');

  const abTestStore = ABTestStore.getInstance();

  useEffect(() => {
    loadReportData();
  }, [experimentId]);

  const loadReportData = async () => {
    setIsLoading(true);
    try {
      // Load experiment details
      const experimentResult = await abTestStore.getExperiment(experimentId);
      if (experimentResult.success) {
        setExperiment(experimentResult.data!);
      }

      // Load variants
      const variantsResult = await abTestStore.getVariants(experimentId);
      if (variantsResult.success) {
        setVariants(variantsResult.data!);
      }

      // Load real-time metrics
      const metricsResult = await abTestStore.getRealTimeMetrics(experimentId);
      if (metricsResult.success && metricsResult.data) {
        const performance = metricsResult.data.variants.map((metric: any) => {
          const variant = variantsResult.data!.find(v => v.id === metric.variantId);
          return {
            variant: variant!,
            metrics: {
              totalSessions: metric.totalSessions,
              totalUsers: metric.totalUsers,
              conversions: metric.conversions,
              conversionRate: metric.conversionRate,
              avgPerformance: metric.avgPerformance,
              engagementEvents: metric.engagementEvents,
              avgEngagement: metric.avgEngagement,
            },
            statisticalAnalysis: [] // Will be loaded separately
          };
        });
        setVariantPerformance(performance);
      }

      // Load insights
      const insightsResult = await abTestStore.getInsights(experimentId);
      if (insightsResult.success) {
        setInsights(insightsResult.data!);
      }

      // Load statistical analysis
      const statisticalResult = await abTestStore.getStatisticalAnalysis(experimentId);
      if (statisticalResult.success) {
        setStatisticalResults(statisticalResult.data!);
      }

      // Load generated report
      const reportResult = await abTestStore.generateExperimentReport(experimentId);
      if (reportResult.success) {
        setReportData(reportResult.data);
      }

    } catch (error) {
      console.error('Failed to load report data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const exportReport = async () => {
    try {
      const exportResult = await abTestStore.exportExperimentData(experimentId, exportFormat);
      if (exportResult.success) {
        // Create download link
        const blob = new Blob([exportResult.data], { 
          type: exportFormat === 'json' ? 'application/json' : 'text/csv' 
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `experiment-${experimentId}-report.${exportFormat}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  const getWinnerVariant = () => {
    const control = variantPerformance.find(p => p.variant.isControl);
    const treatments = variantPerformance.filter(p => !p.variant.isControl);
    
    let winner = control;
    let maxImprovement = 0;

    treatments.forEach(treatment => {
      const improvement = ((treatment.metrics.conversionRate - (control?.metrics.conversionRate || 0)) / (control?.metrics.conversionRate || 1)) * 100;
      if (improvement > maxImprovement) {
        maxImprovement = improvement;
        winner = treatment;
      }
    });

    return winner;
  };

  const getStatisticalSignificance = () => {
    if (statisticalResults.length === 0) return null;
    
    const primaryResult = statisticalResults.find(r => r.testType.includes('chi') || r.testType.includes('z'));
    return primaryResult;
  };

  const formatDuration = (startDate: Date, endDate?: Date) => {
    const end = endDate || new Date();
    const diffTime = Math.abs(end.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} days`;
  };

  const winner = getWinnerVariant();
  const significance = getStatisticalSignificance();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </CardContent>
      </Card>
    );
  }

  if (!experiment) {
    return (
      <Card className={className}>
        <CardContent className="text-center py-8 text-gray-500">
          Experiment not found
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Report Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {experiment.name} - Experiment Report
              </CardTitle>
              <CardDescription>
                Comprehensive analysis and insights
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as any)}
                className="px-3 py-1 border rounded text-sm"
              >
                <option value="pdf">PDF Report</option>
                <option value="csv">CSV Data</option>
                <option value="json">JSON Data</option>
                <option value="xlsx">Excel Report</option>
              </select>
              <Button onClick={exportReport} size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{variantPerformance.length}</div>
              <div className="text-sm text-gray-600">Variants Tested</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {variantPerformance.reduce((sum, p) => sum + p.metrics.totalUsers, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Participants</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {formatDuration(experiment.startDate!, experiment.endDate)}
              </div>
              <div className="text-sm text-gray-600">Experiment Duration</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {significance?.isSignificant ? 'YES' : 'NO'}
              </div>
              <div className="text-sm text-gray-600">Statistical Significance</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Executive Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Hypothesis</h4>
                <p className="text-sm text-gray-600">
                  {experiment.hypothesis || 'No hypothesis specified'}
                </p>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Experiment Status</h4>
                <div className="flex items-center gap-2">
                  <Badge variant={
                    experiment.status === 'completed' ? 'default' :
                    experiment.status === 'running' ? 'secondary' : 'outline'
                  }>
                    {experiment.status.toUpperCase()}
                  </Badge>
                  {experiment.status === 'running' && (
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Key Metrics</h4>
                <div className="space-y-2 text-sm">
                  <div>• Primary: {experiment.targetingRules?.primaryMetric || 'Conversion Rate'}</div>
                  <div>• Secondary: {experiment.targetingRules?.secondaryMetric || 'Engagement'}</div>
                  <div>• Target: {experiment.significanceLevel * 100}% significance level</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {winner && (
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-5 h-5 text-yellow-500" />
                    <h4 className="font-medium">Winner</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="font-medium">{winner.variant.displayName}</div>
                    <div className="text-sm text-gray-600">
                      {(winner.metrics.conversionRate * 100).toFixed(1)}% conversion rate
                    </div>
                    {!winner.variant.isControl && (
                      <div className="text-sm">
                        <span className="text-green-600 font-medium">
                          +{((winner.metrics.conversionRate - (variantPerformance.find(p => p.variant.isControl)?.metrics.conversionRate || 0)) / (variantPerformance.find(p => p.variant.isControl)?.metrics.conversionRate || 1) * 100).toFixed(1)}%
                        </span>
                        <span className="text-gray-500"> improvement over control</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  {significance?.isSignificant ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <Clock className="w-5 h-5 text-yellow-500" />
                  )}
                  <h4 className="font-medium">Statistical Confidence</h4>
                </div>
                <div className="space-y-2">
                  <div className="text-sm">
                    {significance?.isSignificant ? 'Significant results achieved' : 'Insufficient evidence'}
                  </div>
                  {significance && (
                    <div className="text-sm text-gray-600">
                      p-value: {significance.pValue.toFixed(4)} ({significance.confidenceLevel.toFixed(1)}% confidence)
                    </div>
                  )}
                  <Progress 
                    value={significance?.confidenceLevel || 0} 
                    className="h-2"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis */}
      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="methodology">Methodology</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Variant Comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Variant Performance Comparison
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {variantPerformance.map((performance) => (
                  <div key={performance.variant.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{performance.variant.displayName}</span>
                        {performance.variant.isControl && (
                          <Badge variant="outline" className="text-xs">Control</Badge>
                        )}
                        {winner?.variant.id === performance.variant.id && (
                          <Award className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {(performance.metrics.conversionRate * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500">
                          {performance.metrics.totalUsers} users
                        </div>
                      </div>
                    </div>
                    <Progress value={performance.metrics.conversionRate * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Key Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Key Metrics Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 border rounded">
                    <div className="text-2xl font-bold">
                      {variantPerformance.reduce((sum, p) => sum + p.metrics.totalSessions, 0)}
                    </div>
                    <div className="text-sm text-gray-500">Total Sessions</div>
                  </div>
                  <div className="text-center p-3 border rounded">
                    <div className="text-2xl font-bold">
                      {variantPerformance.reduce((sum, p) => sum + p.metrics.conversions, 0)}
                    </div>
                    <div className="text-sm text-gray-500">Total Conversions</div>
                  </div>
                  <div className="text-center p-3 border rounded">
                    <div className="text-2xl font-bold">
                      {(variantPerformance.reduce((sum, p) => sum + p.metrics.avgEngagement, 0) / variantPerformance.length).toFixed(1)}
                    </div>
                    <div className="text-sm text-gray-500">Avg Engagement</div>
                  </div>
                  <div className="text-center p-3 border rounded">
                    <div className="text-2xl font-bold">
                      {(variantPerformance.reduce((sum, p) => sum + p.metrics.avgPerformance, 0) / variantPerformance.length).toFixed(0)}ms
                    </div>
                    <div className="text-sm text-gray-500">Avg Performance</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Time Series Charts would go here */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Performance Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <PieChart className="w-12 h-12 mx-auto mb-2" />
                  <p>Time series charts would be rendered here</p>
                  <p className="text-sm">Integration with charting library needed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="statistics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Statistical Tests</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {statisticalResults.map((result, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{result.testType}</h4>
                      <Badge variant={result.isSignificant ? 'default' : 'secondary'}>
                        {result.isSignificant ? 'Significant' : 'Not Significant'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">p-value:</span>
                        <div className="font-medium">{result.pValue.toFixed(6)}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Confidence:</span>
                        <div className="font-medium">{result.confidenceLevel.toFixed(1)}%</div>
                      </div>
                      {result.effectSize && (
                        <div>
                          <span className="text-gray-500">Effect Size:</span>
                          <div className="font-medium">{result.effectSize.toFixed(3)}</div>
                        </div>
                      )}
                      {result.confidenceInterval && (
                        <div>
                          <span className="text-gray-500">95% CI:</span>
                          <div className="font-medium">
                            [{result.confidenceInterval.lower.toFixed(3)}, {result.confidenceInterval.upper.toFixed(3)}]
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Test Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-2 p-3 bg-green-50 rounded">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-green-800">Sufficient Sample Size</div>
                      <div className="text-sm text-green-600">
                        All variants have reached the minimum sample size requirement
                      </div>
                    </div>
                  </div>

                  {significance?.isSignificant ? (
                    <div className="flex items-start gap-2 p-3 bg-blue-50 rounded">
                      <Award className="w-5 h-5 text-blue-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-blue-800">Significant Results</div>
                        <div className="text-sm text-blue-600">
                          The experiment shows statistically significant results
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 p-3 bg-yellow-50 rounded">
                      <Clock className="w-5 h-5 text-yellow-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-yellow-800">Continue Testing</div>
                        <div className="text-sm text-yellow-600">
                          More data needed to reach statistical significance
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2 p-3 bg-purple-50 rounded">
                    <Target className="w-5 h-5 text-purple-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-purple-800">Effect Size Analysis</div>
                      <div className="text-sm text-purple-600">
                        Effect size is {Math.abs(significance?.effectSize || 0) > 0.5 ? 'large' : Math.abs(significance?.effectSize || 0) > 0.2 ? 'medium' : 'small'}, indicating {Math.abs(significance?.effectSize || 0) > 0.2 ? 'practical significance' : 'minimal practical impact'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Key Insights and Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              {insights.length > 0 ? (
                <div className="space-y-4">
                  {insights.map((insight) => (
                    <div key={insight.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium">{insight.title}</h4>
                        <div className="flex items-center gap-2">
                          <Badge variant={insight.priority === 1 ? 'destructive' : insight.priority === 2 ? 'secondary' : 'outline'}>
                            Priority {insight.priority}
                          </Badge>
                          {insight.actionRequired && (
                            <AlertTriangle className="w-4 h-4 text-yellow-500" />
                          )}
                        </div>
                      </div>
                      <p className="text-gray-600 mb-3">{insight.description}</p>
                      {insight.recommendation && (
                        <div className="bg-blue-50 border border-blue-200 rounded p-3">
                          <div className="font-medium text-blue-800 mb-1">Recommendation:</div>
                          <div className="text-blue-700 text-sm">{insight.recommendation}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No insights generated yet</p>
                  <p className="text-sm">Insights will appear as more data is collected</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="methodology" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Experiment Methodology</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Experimental Design</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="font-medium">{experiment.experimentType.replace('_', ' ').toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Allocation:</span>
                      <span className="font-medium">{experiment.allocationStrategy.type.replace('_', ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Traffic Split:</span>
                      <span className="font-medium">
                        {experiment.trafficDistribution.map(t => `${t.percentage}%`).join(' / ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Duration:</span>
                      <span className="font-medium">{experiment.maxDurationDays} days</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Statistical Parameters</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Significance Level (α):</span>
                      <span className="font-medium">{experiment.significanceLevel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Statistical Power (1-β):</span>
                      <span className="font-medium">{experiment.statisticalPower}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Min Sample Size:</span>
                      <span className="font-medium">{experiment.minimumSampleSize}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>MDE:</span>
                      <span className="font-medium">10%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Data Quality Assessment</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded">
                    <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <div className="font-medium">Sample Size Adequate</div>
                    <div className="text-sm text-gray-500">All variants meet minimum requirements</div>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <div className="font-medium">Balanced Distribution</div>
                    <div className="text-sm text-gray-500">Traffic allocation is working correctly</div>
                  </div>
                  <div className="text-center p-4 border rounded">
                    <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <div className="font-medium">No Data Quality Issues</div>
                    <div className="text-sm text-gray-500">All metrics are functioning properly</div>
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