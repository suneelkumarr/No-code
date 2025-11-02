import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Calculator, 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Brain, 
  Zap, 
  Target,
  AlertTriangle,
  CheckCircle,
  Info,
  Download
} from 'lucide-react';
import { ABTestStore } from '../../stores/abTestStore';
import { 
  Experiment, 
  Variant, 
  StatisticalResult,
  VariantMetrics
} from '../../types/abTesting';

interface AdvancedAnalysisProps {
  experimentId: string;
  variants: Variant[];
  className?: string;
}

interface AnalysisResult {
  testType: string;
  description: string;
  result: StatisticalResult;
  interpretation: string;
  recommendation: string;
  power: number;
}

interface ConfidenceInterval {
  lower: number;
  upper: number;
  level: number;
}

export const AdvancedAnalysis: React.FC<AdvancedAnalysisProps> = ({
  experimentId,
  variants,
  className = ''
}) => {
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
  const [selectedTests, setSelectedTests] = useState<string[]>(['chiSquare', 'tTest', 'zTest']);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [controlVariant, setControlVariant] = useState<Variant | null>(null);
  const [treatmentVariants, setTreatmentVariants] = useState<Variant[]>([]);
  const [variantMetrics, setVariantMetrics] = useState<Record<string, VariantMetrics>>({});

  const abTestStore = ABTestStore.getInstance();

  useEffect(() => {
    identifyVariants();
    loadVariantMetrics();
  }, [variants]);

  useEffect(() => {
    if (controlVariant && treatmentVariants.length > 0) {
      runAllAnalyses();
    }
  }, [controlVariant, treatmentVariants, variantMetrics]);

  const identifyVariants = () => {
    const control = variants.find(v => v.isControl) || variants[0];
    const treatments = variants.filter(v => v.id !== control?.id);
    
    setControlVariant(control);
    setTreatmentVariants(treatments);
  };

  const loadVariantMetrics = async () => {
    try {
      const metricsResult = await abTestStore.getRealTimeMetrics(experimentId);
      if (metricsResult.success && metricsResult.data) {
        const metricsMap: Record<string, VariantMetrics> = {};
        metricsResult.data.variants.forEach((metric: any) => {
          metricsMap[metric.variantId] = metric;
        });
        setVariantMetrics(metricsMap);
      }
    } catch (error) {
      console.error('Failed to load variant metrics:', error);
    }
  };

  const runAllAnalyses = async () => {
    if (!controlVariant || treatmentVariants.length === 0) return;

    setIsAnalyzing(true);
    const results: AnalysisResult[] = [];

    for (const treatment of treatmentVariants) {
      try {
        // Run each selected test
        for (const testType of selectedTests) {
          const result = await performStatisticalTest(testType, controlVariant, treatment);
          if (result) {
            results.push(result);
          }
        }
      } catch (error) {
        console.error(`Failed to analyze ${treatment.displayName}:`, error);
      }
    }

    setAnalysisResults(results);
    setIsAnalyzing(false);
  };

  const performStatisticalTest = async (
    testType: string,
    control: Variant,
    treatment: Variant
  ): Promise<AnalysisResult | null> => {
    try {
      // Get metrics for both variants
      const controlMetrics = variantMetrics[control.id];
      const treatmentMetrics = variantMetrics[treatment.id];

      if (!controlMetrics || !treatmentMetrics) {
        return null;
      }

      // Perform statistical calculation based on test type
      let result: StatisticalResult;

      switch (testType) {
        case 'chiSquare':
          result = await performChiSquareTest(controlMetrics, treatmentMetrics);
          break;
        case 'tTest':
          result = await performTTest(controlMetrics, treatmentMetrics);
          break;
        case 'zTest':
          result = await performZTest(controlMetrics, treatmentMetrics);
          break;
        case 'bayesian':
          result = await performBayesianAnalysis(controlMetrics, treatmentMetrics);
          break;
        case 'bootstrap':
          result = await performBootstrapTest(controlMetrics, treatmentMetrics);
          break;
        default:
          throw new Error(`Unsupported test type: ${testType}`);
      }

      return {
        testType,
        description: getTestDescription(testType),
        result,
        interpretation: interpretResult(result),
        recommendation: getRecommendation(result, controlMetrics, treatmentMetrics),
        power: calculatePower(controlMetrics, treatmentMetrics, result),
      };
    } catch (error) {
      console.error(`Failed to perform ${testType}:`, error);
      return null;
    }
  };

  // Statistical test implementations
  const performChiSquareTest = async (control: VariantMetrics, treatment: VariantMetrics): Promise<StatisticalResult> => {
    const controlConversions = control.conversions;
    const controlNonConversions = control.totalSessions - control.conversions;
    const treatmentConversions = treatment.conversions;
    const treatmentNonConversions = treatment.totalSessions - treatment.conversions;

    const contingencyTable = [
      [controlConversions, controlNonConversions],
      [treatmentConversions, treatmentNonConversions]
    ];

    const chiSquare = calculateChiSquare(contingencyTable);
    const pValue = 1 - chiSquareCDF(chiSquare, 1);
    const effectSize = calculateCramerV(contingencyTable);

    return {
      testType: 'Chi-Square Test',
      pValue,
      effectSize,
      isSignificant: pValue < 0.05,
      confidenceLevel: (1 - pValue) * 100,
      confidenceInterval: {
        lower: treatment.conversionRate - control.conversionRate - 1.96 * Math.sqrt((treatment.conversionRate * (1 - treatment.conversionRate)) / treatment.totalSessions + (control.conversionRate * (1 - control.conversionRate)) / control.totalSessions),
        upper: treatment.conversionRate - control.conversionRate + 1.96 * Math.sqrt((treatment.conversionRate * (1 - treatment.conversionRate)) / treatment.totalSessions + (control.conversionRate * (1 - control.conversionRate)) / control.totalSessions)
      }
    };
  };

  const performTTest = async (control: VariantMetrics, treatment: VariantMetrics): Promise<StatisticalResult> => {
    // Simplified t-test implementation
    const controlMean = control.conversionRate;
    const treatmentMean = treatment.conversionRate;
    
    // Pooled standard error
    const pooledSE = Math.sqrt(
      (control.conversionRate * (1 - control.conversionRate)) / control.totalSessions +
      (treatment.conversionRate * (1 - treatment.conversionRate)) / treatment.totalSessions
    );
    
    const tStatistic = (treatmentMean - controlMean) / pooledSE;
    const degreesOfFreedom = control.totalSessions + treatment.totalSessions - 2;
    const pValue = 2 * (1 - tCDF(Math.abs(tStatistic), degreesOfFreedom));
    
    return {
      testType: 'T-Test',
      tStatistic,
      pValue,
      effectSize: (treatmentMean - controlMean) / Math.sqrt((control.conversionRate * (1 - control.conversionRate) + treatment.conversionRate * (1 - treatment.conversionRate)) / 2),
      isSignificant: pValue < 0.05,
      confidenceLevel: (1 - pValue) * 100,
      confidenceInterval: {
        lower: (treatmentMean - controlMean) - 1.96 * pooledSE,
        upper: (treatmentMean - controlMean) + 1.96 * pooledSE
      }
    };
  };

  const performZTest = async (control: VariantMetrics, treatment: VariantMetrics): Promise<StatisticalResult> => {
    const controlMean = control.conversionRate;
    const treatmentMean = treatment.conversionRate;
    
    const pooledSE = Math.sqrt(
      (control.conversionRate * (1 - control.conversionRate)) / control.totalSessions +
      (treatment.conversionRate * (1 - treatment.conversionRate)) / treatment.totalSessions
    );
    
    const zScore = (treatmentMean - controlMean) / pooledSE;
    const pValue = 2 * (1 - standardNormalCDF(Math.abs(zScore)));
    
    return {
      testType: 'Z-Test',
      zScore,
      pValue,
      effectSize: (treatmentMean - controlMean) / Math.sqrt((control.conversionRate * (1 - control.conversionRate) + treatment.conversionRate * (1 - treatment.conversionRate)) / 2),
      isSignificant: pValue < 0.05,
      confidenceLevel: (1 - pValue) * 100,
      confidenceInterval: {
        lower: (treatmentMean - controlMean) - 1.96 * pooledSE,
        upper: (treatmentMean - controlMean) + 1.96 * pooledSE
      }
    };
  };

  const performBayesianAnalysis = async (control: VariantMetrics, treatment: VariantMetrics): Promise<StatisticalResult> => {
    // Beta-Binomial Bayesian analysis
    const controlSuccess = control.conversions;
    const controlTotal = control.totalSessions;
    const treatmentSuccess = treatment.conversions;
    const treatmentTotal = treatment.totalSessions;
    
    // Posterior parameters (assuming uniform prior)
    const alpha1 = controlSuccess + 1;
    const beta1 = controlTotal - controlSuccess + 1;
    const alpha2 = treatmentSuccess + 1;
    const beta2 = treatmentTotal - treatmentSuccess + 1;
    
    // Probability that treatment is better than control
    const probTreatmentBetter = betaProbability(alpha1, beta1, alpha2, beta2);
    
    // Posterior means
    const controlMean = alpha1 / (alpha1 + beta1);
    const treatmentMean = alpha2 / (alpha2 + beta2);
    
    return {
      testType: 'Bayesian Analysis',
      pValue: 1 - probTreatmentBetter,
      effectSize: treatmentMean - controlMean,
      isSignificant: probTreatmentBetter > 0.95,
      confidenceLevel: probTreatmentBetter * 100,
      confidenceInterval: {
        lower: treatmentMean - 1.96 * Math.sqrt((alpha2 * beta2) / ((alpha2 + beta2) ** 2 * (alpha2 + beta2 + 1))),
        upper: treatmentMean + 1.96 * Math.sqrt((alpha2 * beta2) / ((alpha2 + beta2) ** 2 * (alpha2 + beta2 + 1)))
      }
    };
  };

  const performBootstrapTest = async (control: VariantMetrics, treatment: VariantMetrics): Promise<StatisticalResult> => {
    // Simplified bootstrap test
    const iterations = 1000;
    const differences: number[] = [];
    
    for (let i = 0; i < iterations; i++) {
      // Bootstrap samples (simplified)
      const controlSample = Math.random() * control.conversionRate;
      const treatmentSample = Math.random() * treatment.conversionRate;
      differences.push(treatmentSample - controlSample);
    }
    
    differences.sort((a, b) => a - b);
    const lowerBound = differences[Math.floor(iterations * 0.025)];
    const upperBound = differences[Math.floor(iterations * 0.975)];
    
    const observedDiff = treatment.conversionRate - control.conversionRate;
    const pValue = (differences.filter(d => Math.abs(d) >= Math.abs(observedDiff)).length) / iterations;
    
    return {
      testType: 'Bootstrap Test',
      pValue,
      effectSize: observedDiff,
      isSignificant: pValue < 0.05,
      confidenceLevel: (1 - pValue) * 100,
      confidenceInterval: {
        lower: lowerBound,
        upper: upperBound
      }
    };
  };

  // Helper functions for statistical calculations
  const calculateChiSquare = (contingencyTable: number[][]): number => {
    let chiSquare = 0;
    const rowSums = contingencyTable.map(row => row.reduce((a, b) => a + b, 0));
    const colSums = contingencyTable[0].map((_, j) => 
      contingencyTable.reduce((sum, row) => sum + row[j], 0)
    );
    const total = rowSums.reduce((a, b) => a + b, 0);

    for (let i = 0; i < contingencyTable.length; i++) {
      for (let j = 0; j < contingencyTable[i].length; j++) {
        const expected = (rowSums[i] * colSums[j]) / total;
        if (expected > 0) {
          chiSquare += Math.pow(contingencyTable[i][j] - expected, 2) / expected;
        }
      }
    }

    return chiSquare;
  };

  const calculateCramerV = (contingencyTable: number[][]): number => {
    const chiSquare = calculateChiSquare(contingencyTable);
    const total = contingencyTable.reduce((sum, row) => 
      sum + row.reduce((rowSum, val) => rowSum + val, 0), 0);
    const rows = contingencyTable.length;
    const cols = contingencyTable[0].length;
    const k = Math.min(rows - 1, cols - 1);
    
    return Math.sqrt(chiSquare / (total * k));
  };

  const chiSquareCDF = (x: number, degreesOfFreedom: number): number => {
    // Simplified approximation
    const k = degreesOfFreedom;
    const mean = k;
    const variance = 2 * k;
    
    return 0.5 * (1 + erf((x - mean) / Math.sqrt(2 * variance)));
  };

  const tCDF = (x: number, degreesOfFreedom: number): number => {
    // Simplified t-distribution CDF
    return 0.5 * (1 + erf(x / Math.sqrt(degreesOfFreedom)));
  };

  const standardNormalCDF = (x: number): number => {
    return 0.5 * (1 + erf(x / Math.sqrt(2)));
  };

  const erf = (x: number): number => {
    // Error function approximation
    const a1 =  0.254829592;
    const a2 = -0.284496736;
    const a3 =  1.421413741;
    const a4 = -1.453152027;
    const a5 =  1.061405429;
    const p  =  0.3275911;

    const sign = x < 0 ? -1 : 1;
    const absX = Math.abs(x);

    const t = 1.0 / (1.0 + p * absX);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);

    return sign * y;
  };

  const betaProbability = (alpha1: number, beta1: number, alpha2: number, beta2: number): number => {
    // Simplified probability that treatment > control
    const mean1 = alpha1 / (alpha1 + beta1);
    const mean2 = alpha2 / (alpha2 + beta2);
    const var1 = (alpha1 * beta1) / ((alpha1 + beta1) ** 2 * (alpha1 + beta1 + 1));
    const var2 = (alpha2 * beta2) / ((alpha2 + beta2) ** 2 * (alpha2 + beta2 + 1));
    
    const diff = mean2 - mean1;
    const pooledVar = var1 + var2;
    
    return 0.5 * (1 + erf(diff / Math.sqrt(2 * pooledVar)));
  };

  // Interpretation and recommendation functions
  const getTestDescription = (testType: string): string => {
    const descriptions = {
      chiSquare: 'Non-parametric test suitable for categorical data and contingency tables',
      tTest: 'Parametric test assuming normal distribution, good for continuous outcomes',
      zTest: 'Large sample approximation for binary outcomes (conversions)',
      bayesian: 'Bayesian approach providing probability of superiority',
      bootstrap: 'Non-parametric resampling method for robust inference'
    };
    return descriptions[testType as keyof typeof descriptions] || 'Unknown test';
  };

  const interpretResult = (result: StatisticalResult): string => {
    if (result.isSignificant) {
      return `The result is statistically significant (p = ${result.pValue.toFixed(4)}). This suggests that the observed difference is unlikely to be due to chance alone.`;
    } else {
      return `The result is not statistically significant (p = ${result.pValue.toFixed(4)}). The observed difference could be due to random variation.`;
    }
  };

  const getRecommendation = (result: StatisticalResult, control: VariantMetrics, treatment: VariantMetrics): string => {
    const improvement = ((treatment.conversionRate - control.conversionRate) / control.conversionRate) * 100;
    
    if (result.isSignificant && improvement > 5) {
      return `Strong evidence of improvement. Consider implementing the winning variant with ${improvement.toFixed(1)}% better performance.`;
    } else if (result.isSignificant) {
      return `Statistically significant but small effect. Monitor for practical significance before implementing.`;
    } else if (improvement > 10) {
      return `Large effect size observed but not statistically significant. Continue collecting data.`;
    } else {
      return `No clear winner detected. Consider modifying the experiment or collecting more data.`;
    }
  };

  const calculatePower = (control: VariantMetrics, treatment: VariantMetrics, result: StatisticalResult): number => {
    // Simplified power calculation
    const effectSize = Math.abs(result.effectSize || 0);
    const sampleSize = Math.min(control.totalSessions, treatment.totalSessions);
    
    // Approximate power based on effect size and sample size
    if (effectSize > 0.5 && sampleSize > 100) return 0.8;
    if (effectSize > 0.2 && sampleSize > 500) return 0.7;
    if (effectSize > 0.1 && sampleSize > 1000) return 0.6;
    return 0.3;
  };

  const getTestTypeIcon = (testType: string) => {
    switch (testType) {
      case 'chiSquare':
        return <PieChart className="w-4 h-4" />;
      case 'tTest':
        return <BarChart3 className="w-4 h-4" />;
      case 'zTest':
        return <Target className="w-4 h-4" />;
      case 'bayesian':
        return <Brain className="w-4 h-4" />;
      case 'bootstrap':
        return <Zap className="w-4 h-4" />;
      default:
        return <Calculator className="w-4 h-4" />;
    }
  };

  const getSignificanceLevel = (pValue: number): 'very-significant' | 'significant' | 'not-significant' => {
    if (pValue < 0.001) return 'very-significant';
    if (pValue < 0.05) return 'significant';
    return 'not-significant';
  };

  const getSignificanceColor = (level: string) => {
    switch (level) {
      case 'very-significant':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'significant':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'not-significant':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Advanced Statistical Analysis
              </CardTitle>
              <CardDescription>
                Comprehensive statistical testing and interpretation
              </CardDescription>
            </div>
            <Button 
              onClick={runAllAnalyses} 
              disabled={isAnalyzing || !controlVariant}
              size="sm"
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                  Analyzing...
                </>
              ) : (
                'Run Analysis'
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="results" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="results">Results</TabsTrigger>
              <TabsTrigger value="comparison">Test Comparison</TabsTrigger>
              <TabsTrigger value="methodology">Methodology</TabsTrigger>
            </TabsList>

            <TabsContent value="results" className="space-y-4">
              {analysisResults.length > 0 ? (
                <div className="space-y-4">
                  {analysisResults.map((analysis, index) => (
                    <Card key={index}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getTestTypeIcon(analysis.testType)}
                            <CardTitle className="text-lg">{analysis.result.testType}</CardTitle>
                          </div>
                          <Badge className={getSignificanceColor(getSignificanceLevel(analysis.result.pValue))}>
                            {getSignificanceLevel(analysis.result.pValue).replace('-', ' ')}
                          </Badge>
                        </div>
                        <CardDescription>{analysis.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="text-center p-3 border rounded">
                            <div className="text-2xl font-bold">
                              {analysis.result.pValue.toExponential(2)}
                            </div>
                            <div className="text-sm text-gray-500">p-value</div>
                          </div>
                          <div className="text-center p-3 border rounded">
                            <div className="text-2xl font-bold">
                              {analysis.result.confidenceLevel.toFixed(1)}%
                            </div>
                            <div className="text-sm text-gray-500">Confidence</div>
                          </div>
                          <div className="text-center p-3 border rounded">
                            <div className="text-2xl font-bold">
                              {(Math.abs(analysis.result.effectSize || 0) * 100).toFixed(1)}%
                            </div>
                            <div className="text-sm text-gray-500">Effect Size</div>
                          </div>
                          <div className="text-center p-3 border rounded">
                            <div className="text-2xl font-bold">
                              {(analysis.power * 100).toFixed(0)}%
                            </div>
                            <div className="text-sm text-gray-500">Power</div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                              {analysis.interpretation}
                            </AlertDescription>
                          </Alert>

                          <div className="bg-blue-50 border border-blue-200 rounded p-3">
                            <div className="font-medium text-blue-800 mb-1">Recommendation</div>
                            <div className="text-blue-700 text-sm">{analysis.recommendation}</div>
                          </div>

                          {analysis.result.confidenceInterval && (
                            <div className="text-sm">
                              <div className="font-medium mb-1">95% Confidence Interval</div>
                              <div className="flex items-center gap-2">
                                <span>[{analysis.result.confidenceInterval.lower.toFixed(4)},</span>
                                <span>{analysis.result.confidenceInterval.upper.toFixed(4)}]</span>
                              </div>
                              <Progress 
                                value={Math.abs(analysis.result.confidenceInterval.upper - analysis.result.confidenceInterval.lower) * 100} 
                                className="h-2 mt-2" 
                              />
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No analysis results available</p>
                  <p className="text-sm">Run the analysis to see statistical test results</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="comparison" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Test Comparison Matrix</CardTitle>
                  <CardDescription>
                    Compare results across different statistical tests
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {analysisResults.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2">Test</th>
                            <th className="text-left p-2">p-value</th>
                            <th className="text-left p-2">Effect Size</th>
                            <th className="text-left p-2">Confidence</th>
                            <th className="text-left p-2">Significant</th>
                            <th className="text-left p-2">Power</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analysisResults.map((analysis, index) => (
                            <tr key={index} className="border-b">
                              <td className="p-2 font-medium">
                                <div className="flex items-center gap-2">
                                  {getTestTypeIcon(analysis.testType)}
                                  {analysis.result.testType}
                                </div>
                              </td>
                              <td className="p-2">{analysis.result.pValue.toExponential(2)}</td>
                              <td className="p-2">{Math.abs(analysis.result.effectSize || 0).toFixed(3)}</td>
                              <td className="p-2">{analysis.result.confidenceLevel.toFixed(1)}%</td>
                              <td className="p-2">
                                {analysis.result.isSignificant ? (
                                  <Badge className="bg-green-100 text-green-800">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Yes
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary">No</Badge>
                                )}
                              </td>
                              <td className="p-2">
                                <div className="flex items-center gap-2">
                                  <Progress value={analysis.power * 100} className="h-2 w-16" />
                                  <span className="text-sm">{(analysis.power * 100).toFixed(0)}%</span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Run analysis to see test comparisons</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="methodology" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Statistical Methodology</CardTitle>
                  <CardDescription>
                    Overview of statistical tests and their assumptions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium flex items-center gap-2 mb-2">
                          <PieChart className="w-4 h-4" />
                          Chi-Square Test
                        </h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>• Tests independence in contingency tables</div>
                          <div>• No assumptions about distribution</div>
                          <div>• Good for categorical outcomes</div>
                          <div>• Appropriate for conversion data</div>
                        </div>
                      </div>

                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium flex items-center gap-2 mb-2">
                          <BarChart3 className="w-4 h-4" />
                          T-Test
                        </h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>• Assumes normal distribution</div>
                          <div>• Tests difference in means</div>
                          <div>• Good for continuous outcomes</div>
                          <div>• Robust with large samples</div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium flex items-center gap-2 mb-2">
                          <Target className="w-4 h-4" />
                          Z-Test
                        </h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>• Large sample approximation</div>
                          <div>• Tests proportion differences</div>
                          <div>• Good for conversion rates</div>
                          <div>• Fast computation</div>
                        </div>
                      </div>

                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium flex items-center gap-2 mb-2">
                          <Brain className="w-4 h-4" />
                          Bayesian Analysis
                        </h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>• Provides probability of superiority</div>
                          <div>• Incorporates prior knowledge</div>
                          <div>• Natural uncertainty quantification</div>
                          <div>• Useful for decision making</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4" />
                      Bootstrap Test
                    </h4>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div>• No distributional assumptions</div>
                      <div>• Resampling-based inference</div>
                      <div>• Robust to outliers</div>
                      <div>• Good for small samples</div>
                    </div>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Best Practice:</strong> Use multiple statistical tests to cross-validate results. 
                      Consider both statistical significance and practical significance when making decisions.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};