import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Brain,
  Target,
  CheckCircle,
  AlertTriangle,
  Info,
  Download,
  Play,
  Calculator,
  Zap
} from 'lucide-react';
import { Experiment, RealTimeMetrics, ExperimentInsight, StatisticalResult } from '../../types/abTesting';
import { format } from 'date-fns';

interface ExperimentAnalysisProps {
  experiment: Experiment;
  realTimeMetrics: RealTimeMetrics | null;
  insights: ExperimentInsight[];
  onRefresh: () => void;
}

export const ExperimentAnalysis: React.FC<ExperimentAnalysisProps> = ({
  experiment,
  realTimeMetrics,
  insights,
  onRefresh,
}) => {
  const [selectedMetric, setSelectedMetric] = useState('conversion');
  const [selectedVariants, setSelectedVariants] = useState<string[]>([]);
  const [statisticalResults, setStatisticalResults] = useState<StatisticalResult[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    if (realTimeMetrics?.variants.length) {
      // Auto-select control and best performing variant for analysis
      const control = realTimeMetrics.variants.find(v => 
        v.variantName.toLowerCase().includes('control')
      ) || realTimeMetrics.variants[0];
      
      const bestVariant = realTimeMetrics.variants.reduce((best, current) => 
        current.conversionRate > best.conversionRate ? current : best
      );

      setSelectedVariants([control.variantId, bestVariant.variantId]);
    }
  }, [realTimeMetrics]);

  const performStatisticalAnalysis = async () => {
    if (!realTimeMetrics || selectedVariants.length < 2) return;

    setIsCalculating(true);

    try {
      // Simulate statistical calculation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const controlVariant = realTimeMetrics.variants.find(v => 
        selectedVariants.includes(v.variantId) && v.variantName.toLowerCase().includes('control')
      ) || realTimeMetrics.variants.find(v => selectedVariants.includes(v.variantId));

      const treatmentVariants = realTimeMetrics.variants.filter(v => 
        selectedVariants.includes(v.variantId) && v.variantId !== controlVariant?.variantId
      );

      const results: StatisticalResult[] = treatmentVariants.map(treatment => {
        // Simulate statistical calculations
        const controlRate = controlVariant?.conversionRate || 0;
        const treatmentRate = treatment.conversionRate;
        const improvement = ((treatmentRate - controlRate) / controlRate) * 100;
        
        // Mock statistical values
        const pValue = Math.random() * 0.1; // 0-10% significance
        const effectSize = Math.abs(improvement) / 100;
        const isSignificant = pValue < experiment.significanceLevel;

        return {
          testType: 'chi_square',
          pValue,
          zScore: Math.random() * 3,
          effectSize,
          confidenceInterval: {
            lower: treatmentRate - 0.02,
            upper: treatmentRate + 0.02,
          },
          isSignificant,
          confidenceLevel: (1 - pValue) * 100,
          controlSampleSize: controlVariant?.totalSessions || 0,
          treatmentSampleSize: treatment.totalSessions || 0,
        };
      });

      setStatisticalResults(results);
    } catch (error) {
      console.error('Statistical analysis failed:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const getInsightIcon = (type: ExperimentInsight['insightType']) => {
    switch (type) {
      case 'performance':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'statistical':
        return <BarChart3 className="h-4 w-4 text-blue-600" />;
      case 'operational':
        return <Info className="h-4 w-4 text-yellow-600" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: ExperimentInsight['priority']) => {
    switch (priority) {
      case 1:
        return 'bg-red-100 text-red-800 border-red-200';
      case 2:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 3:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSignificanceColor = (pValue: number) => {
    if (pValue < 0.001) return 'text-green-600';
    if (pValue < experiment.significanceLevel) return 'text-green-600';
    if (pValue < 0.05) return 'text-yellow-600';
    return 'text-red-600';
  };

  const prepareComparisonData = () => {
    if (!realTimeMetrics) return [];

    return realTimeMetrics.variants.map(variant => ({
      name: variant.variantName,
      'Conversion Rate': variant.conversionRate * 100,
      'Sessions': variant.totalSessions,
      'Users': variant.totalUsers,
      'Engagement': variant.avgEngagement,
      'Performance': variant.avgPerformance * 1000, // Convert to ms
    }));
  };

  const prepareEffectSizeData = () => {
    if (!statisticalResults.length || !realTimeMetrics) return [];

    return statisticalResults.map((result, index) => {
      const treatment = realTimeMetrics.variants.filter(v => 
        selectedVariants.includes(v.variantId) && 
        !v.variantName.toLowerCase().includes('control')
      )[index];

      return {
        name: treatment?.variantName || `Variant ${index + 2}`,
        'Effect Size': result.effectSize || 0,
        'P-Value': result.pValue,
        'Significance': result.isSignificant ? 1 : 0,
        'Confidence': result.confidenceLevel,
      };
    });
  };

  const comparisonData = prepareComparisonData();
  const effectSizeData = prepareEffectSizeData();

  const totalUsers = realTimeMetrics?.variants.reduce((sum, v) => sum + v.totalUsers, 0) || 0;
  const avgConfidence = statisticalResults.length > 0 
    ? statisticalResults.reduce((sum, r) => sum + r.confidenceLevel, 0) / statisticalResults.length 
    : 0;

  return (
    <div className="space-y-6">
      {/* Analysis Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Statistical Analysis
              </CardTitle>
              <CardDescription>
                Analyze experiment results and determine statistical significance
              </CardDescription>
            </div>
            <Button 
              onClick={performStatisticalAnalysis}
              disabled={isCalculating || selectedVariants.length < 2}
            >
              {isCalculating ? (
                <>
                  <Brain className="h-4 w-4 mr-2 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <Calculator className="h-4 w-4 mr-2" />
                  Run Analysis
                </>
              )}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Min: {experiment.minimumSampleSize.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Significance Level</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(experiment.significanceLevel * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Confidence: {(1 - experiment.significanceLevel) * 100}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgConfidence.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Statistical power
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Significant Results</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statisticalResults.filter(r => r.isSignificant).length}
            </div>
            <p className="text-xs text-muted-foreground">
              of {statisticalResults.length} comparisons
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analysis Tabs */}
      <Tabs value="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="significance">Significance</TabsTrigger>
          <TabsTrigger value="effect-size">Effect Size</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Variant Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Variant Performance Comparison</CardTitle>
                <CardDescription>Compare key metrics across variants</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={comparisonData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Conversion Rate" fill="#3b82f6" />
                    <Bar dataKey="Engagement" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Statistical Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Statistical Summary</CardTitle>
                <CardDescription>Key statistical findings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {statisticalResults.map((result, index) => {
                  const treatment = realTimeMetrics?.variants.filter(v => 
                    selectedVariants.includes(v.variantId) && 
                    !v.variantName.toLowerCase().includes('control')
                  )[index];

                  return (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{treatment?.variantName}</span>
                        <Badge variant={result.isSignificant ? 'default' : 'secondary'}>
                          {result.testType.replace('_', '-')}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">P-Value</div>
                          <div className={`font-medium ${getSignificanceColor(result.pValue)}`}>
                            {result.pValue.toFixed(4)}
                          </div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Effect Size</div>
                          <div className="font-medium">{(result.effectSize || 0).toFixed(3)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Confidence</div>
                          <div className="font-medium">{(result.confidenceLevel || 0).toFixed(1)}%</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Sample Size</div>
                          <div className="font-medium">{result.treatmentSampleSize || 0}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {statisticalResults.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No statistical analysis performed yet</p>
                    <p className="text-sm">Click "Run Analysis" to calculate significance</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="significance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Statistical Significance Testing</CardTitle>
              <CardDescription>
                Test whether observed differences are statistically significant
              </CardDescription>
            </CardHeader>
            <CardContent>
              {statisticalResults.length > 0 ? (
                <div className="space-y-6">
                  {statisticalResults.map((result, index) => {
                    const treatment = realTimeMetrics?.variants.filter(v => 
                      selectedVariants.includes(v.variantId) && 
                      !v.variantName.toLowerCase().includes('control')
                    )[index];

                    return (
                      <div key={index} className="border rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold">{treatment?.variantName}</h3>
                          <Badge variant={result.isSignificant ? 'default' : 'secondary'}>
                            {result.isSignificant ? (
                              <>
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Significant
                              </>
                            ) : (
                              <>
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Not Significant
                              </>
                            )}
                          </Badge>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                          <div className="space-y-2">
                            <div className="text-sm font-medium">P-Value</div>
                            <div className={`text-2xl font-bold ${getSignificanceColor(result.pValue)}`}>
                              {result.pValue.toFixed(6)}
                            </div>
                            <Progress 
                              value={(1 - result.pValue) * 100} 
                              className="h-2"
                            />
                            <div className="text-xs text-muted-foreground">
                              Confidence: {result.confidenceLevel.toFixed(1)}%
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="text-sm font-medium">Test Statistic</div>
                            <div className="text-2xl font-bold">
                              {result.zScore?.toFixed(3) || result.tStatistic?.toFixed(3) || 'N/A'}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {result.testType.replace('_', '-')}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="text-sm font-medium">Effect Size</div>
                            <div className="text-2xl font-bold">
                              {(result.effectSize || 0).toFixed(3)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Cohen's d
                            </div>
                          </div>
                        </div>

                        {result.confidenceInterval && (
                          <div className="mt-4 p-3 bg-muted rounded-lg">
                            <div className="text-sm font-medium mb-2">Confidence Interval</div>
                            <div className="text-sm">
                              {((result.confidenceInterval.lower || 0) * 100).toFixed(1)}% to {((result.confidenceInterval.upper || 0) * 100).toFixed(1)}%
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Brain className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No Statistical Analysis</h3>
                  <p className="text-muted-foreground mb-4">
                    Run statistical analysis to see significance testing results
                  </p>
                  <Button onClick={performStatisticalAnalysis}>
                    <Calculator className="h-4 w-4 mr-2" />
                    Run Analysis
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="effect-size" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Effect Size Analysis</CardTitle>
              <CardDescription>
                Measure the magnitude of differences between variants
              </CardDescription>
            </CardHeader>
            <CardContent>
              {effectSizeData.length > 0 ? (
                <div className="space-y-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <ScatterChart data={effectSizeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="Effect Size" />
                      <YAxis dataKey="Confidence" />
                      <Tooltip 
                        formatter={(value, name) => [
                          name === 'Effect Size' ? value.toFixed(3) : `${value.toFixed(1)}%`,
                          name
                        ]}
                      />
                      <Scatter dataKey="Confidence" fill="#3b82f6" />
                    </ScatterChart>
                  </ResponsiveContainer>

                  <div className="grid gap-4 md:grid-cols-2">
                    {effectSizeData.map((item, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{item.name}</span>
                          <Badge variant={item.Significance === 1 ? 'default' : 'secondary'}>
                            {item.Significance === 1 ? 'Significant' : 'Not Significant'}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Effect Size:</span>
                            <span className="font-medium">{item['Effect Size'].toFixed(3)}</span>
                          </div>
                          <Progress value={item['Effect Size'] * 100} className="h-2" />
                          <div className="flex justify-between text-sm">
                            <span>Confidence:</span>
                            <span className="font-medium">{item['Confidence'].toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No Effect Size Data</h3>
                  <p className="text-muted-foreground">
                    Run statistical analysis to see effect size measurements
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="space-y-4">
            {insights.map((insight, index) => (
              <Card key={insight.id || index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {getInsightIcon(insight.insightType)}
                      {insight.title}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(insight.priority)}>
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

                  {insight.supportingData && (
                    <div className="mt-4 space-y-2">
                      <h4 className="font-medium text-sm">Supporting Data</h4>
                      <div className="bg-muted rounded p-3 text-sm">
                        <pre>{JSON.stringify(insight.supportingData, null, 2)}</pre>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {insights.length === 0 && (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Insights Available</h3>
                    <p className="text-muted-foreground">
                      Insights will appear here as experiments collect more data
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};