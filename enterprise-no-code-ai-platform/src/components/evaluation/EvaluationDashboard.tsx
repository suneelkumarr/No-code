import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Activity,
  Brain,
  Shield,
  Target,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  BarChart3,
  Zap,
  Eye,
  Clock,
  Cpu,
  Database
} from 'lucide-react';

interface EvaluationResult {
  id: string;
  timestamp: Date;
  metadata: {
    name: string;
    version: string;
    provider: string;
    modelType: string;
    parameters: number;
    trainingData: string;
    capabilities: string[];
  };
  config: {
    benchmarkSuite: string[];
    metrics: string[];
    enableBiasTesting: boolean;
    enableRobustnessTesting: boolean;
    enableExplainability: boolean;
    enableStressTesting: boolean;
  };
  standardBenchmarks: Record<string, number>;
  customMetrics: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    loss: number;
    perplexity?: number;
    bleuScore?: number;
    rougeScore?: {
      rouge1: number;
      rouge2: number;
      rougeL: number;
    };
  };
  biasAnalysis: {
    demographicParity: number;
    equalizedOdds: number;
    calibration: number;
    individualFairness: number;
    counterfactualFairness: number;
  };
  robustnessAnalysis: {
    adversarialAccuracy: number;
    perturbationStability: number;
    noiseRobustness: number;
    domainShift: number;
  };
  explainabilityData: {
    featureImportance: Record<string, number>;
    limeExplanation?: {
      featureContributions: Record<string, number>;
      confidence: number;
    };
  };
  stressTestResults: {
    memoryUsage: number;
    inferenceTime: number;
    throughput: number;
    errorRate: number;
    resourceUtilization: {
      cpu: number;
      memory: number;
      gpu: number;
    };
    edgeCases: {
      emptyInput: number;
      veryLongInput: number;
      specialCharacters: number;
      outOfVocabulary: number;
    };
  };
  overallScore: number;
  recommendations: string[];
  report: {
    summary: string;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
  };
}

const EvaluationDashboard: React.FC = () => {
  const [selectedEvaluation, setSelectedEvaluation] = useState<EvaluationResult | null>(null);
  const [evaluations, setEvaluations] = useState<EvaluationResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading evaluation history
    setTimeout(() => {
      const mockEvaluations: EvaluationResult[] = [
        {
          id: 'eval_1234567890_abc123def',
          timestamp: new Date('2025-10-30T10:30:00'),
          metadata: {
            name: 'GPT-4-Claude-Hybrid',
            version: '1.0.0',
            provider: 'OpenAI',
            modelType: 'text-generation',
            parameters: 175000000000,
            trainingData: 'Common Crawl, Books, WebText',
            capabilities: ['text-generation', 'reasoning', 'coding']
          },
          config: {
            benchmarkSuite: ['GLUE', 'SuperGLUE', 'MMLU', 'HellaSwag'],
            metrics: ['accuracy', 'f1-score', 'bleu'],
            enableBiasTesting: true,
            enableRobustnessTesting: true,
            enableExplainability: true,
            enableStressTesting: true
          },
          standardBenchmarks: {
            'GLUE': 87.5,
            'SuperGLUE': 82.3,
            'MMLU': 76.8,
            'HellaSwag': 84.2
          },
          customMetrics: {
            accuracy: 0.875,
            precision: 0.89,
            recall: 0.85,
            f1Score: 0.869,
            loss: 0.23,
            perplexity: 15.7,
            bleuScore: 32.4,
            rougeScore: {
              rouge1: 0.72,
              rouge2: 0.58,
              rougeL: 0.68
            }
          },
          biasAnalysis: {
            demographicParity: 0.87,
            equalizedOdds: 0.84,
            calibration: 0.91,
            individualFairness: 0.82,
            counterfactualFairness: 0.79
          },
          robustnessAnalysis: {
            adversarialAccuracy: 0.73,
            perturbationStability: 0.86,
            noiseRobustness: 0.78,
            domainShift: 0.81
          },
          explainabilityData: {
            featureImportance: {
              'context_length': 0.23,
              'token_type': 0.19,
              'attention_heads': 0.15,
              'embedding_dim': 0.12,
              'layer_depth': 0.11,
              'dropout_rate': 0.08,
              'learning_rate': 0.07,
              'batch_size': 0.05
            },
            limeExplanation: {
              featureContributions: {
                'context_length': 0.15,
                'token_type': 0.12,
                'attention_heads': 0.10
              },
              confidence: 0.89
            }
          },
          stressTestResults: {
            memoryUsage: 2847,
            inferenceTime: 156,
            throughput: 1247,
            errorRate: 0.003,
            resourceUtilization: {
              cpu: 72,
              memory: 85,
              gpu: 68
            },
            edgeCases: {
              emptyInput: 0.001,
              veryLongInput: 0.012,
              specialCharacters: 0.008,
              outOfVocabulary: 0.015
            }
          },
          overallScore: 82.4,
          recommendations: [
            'Model shows good performance across most benchmarks',
            'Consider improving adversarial robustness through adversarial training',
            'Bias metrics are acceptable but could be further reduced'
          ],
          report: {
            summary: 'Model evaluation completed with overall score of 82.4/100. 3 strengths and 1 weaknesses identified.',
            strengths: [
              'Excellent calibration metrics (91%)',
              'Strong performance on GLUE benchmark (87.5%)',
              'Good stress test resilience'
            ],
            weaknesses: [
              'Could improve adversarial robustness (73%)'
            ],
            recommendations: [
              'Consider implementing adversarial training to improve robustness',
              'Fine-tune on more diverse datasets to reduce bias'
            ]
          }
        }
      ];
      setEvaluations(mockEvaluations);
      setSelectedEvaluation(mockEvaluations[0]);
      setIsLoading(false);
    }, 1000);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!selectedEvaluation) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No evaluation data available</p>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  // Prepare data for charts
  const benchmarkData = Object.entries(selectedEvaluation.standardBenchmarks).map(([name, score]) => ({
    name,
    score
  }));

  const metricsData = [
    { name: 'Accuracy', value: selectedEvaluation.customMetrics.accuracy * 100 },
    { name: 'Precision', value: selectedEvaluation.customMetrics.precision * 100 },
    { name: 'Recall', value: selectedEvaluation.customMetrics.recall * 100 },
    { name: 'F1 Score', value: selectedEvaluation.customMetrics.f1Score * 100 }
  ];

  const biasData = [
    { subject: 'Demographic Parity', value: selectedEvaluation.biasAnalysis.demographicParity * 100, fullMark: 100 },
    { subject: 'Equalized Odds', value: selectedEvaluation.biasAnalysis.equalizedOdds * 100, fullMark: 100 },
    { subject: 'Calibration', value: selectedEvaluation.biasAnalysis.calibration * 100, fullMark: 100 },
    { subject: 'Individual Fairness', value: selectedEvaluation.biasAnalysis.individualFairness * 100, fullMark: 100 },
    { subject: 'Counterfactual', value: selectedEvaluation.biasAnalysis.counterfactualFairness * 100, fullMark: 100 }
  ];

  const resourceData = [
    { name: 'CPU', value: selectedEvaluation.stressTestResults.resourceUtilization.cpu },
    { name: 'Memory', value: selectedEvaluation.stressTestResults.resourceUtilization.memory },
    { name: 'GPU', value: selectedEvaluation.stressTestResults.resourceUtilization.gpu }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Model Evaluation Dashboard</h1>
          <p className="text-muted-foreground">
            Comprehensive evaluation and benchmarking results
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">Evaluation ID: {selectedEvaluation.id}</Badge>
          <Badge className={getScoreBadgeColor(selectedEvaluation.overallScore)}>
            Score: {selectedEvaluation.overallScore.toFixed(1)}/100
          </Badge>
        </div>
      </div>

      {/* Model Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>Model Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Model Name</p>
              <p className="text-lg">{selectedEvaluation.metadata.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Provider</p>
              <p className="text-lg">{selectedEvaluation.metadata.provider}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Parameters</p>
              <p className="text-lg">{(selectedEvaluation.metadata.parameters / 1e9).toFixed(0)}B</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Model Type</p>
              <p className="text-lg">{selectedEvaluation.metadata.modelType}</p>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="flex flex-wrap gap-2">
            {selectedEvaluation.metadata.capabilities.map((capability) => (
              <Badge key={capability} variant="secondary">
                {capability}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Evaluation Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
          <TabsTrigger value="bias">Bias & Fairness</TabsTrigger>
          <TabsTrigger value="robustness">Robustness</TabsTrigger>
          <TabsTrigger value="explainability">Explainability</TabsTrigger>
          <TabsTrigger value="stress">Stress Tests</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Score</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${getScoreColor(selectedEvaluation.overallScore)}`}>
                  {selectedEvaluation.overallScore.toFixed(1)}/100
                </div>
                <Progress value={selectedEvaluation.overallScore} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(selectedEvaluation.customMetrics.accuracy * 100).toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  F1: {(selectedEvaluation.customMetrics.f1Score * 100).toFixed(1)}%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fairness Score</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(selectedEvaluation.biasAnalysis.demographicParity * 100).toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Calibration: {(selectedEvaluation.biasAnalysis.calibration * 100).toFixed(1)}%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Robustness</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(selectedEvaluation.robustnessAnalysis.adversarialAccuracy * 100).toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Stability: {(selectedEvaluation.robustnessAnalysis.perturbationStability * 100).toFixed(1)}%
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Report Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Evaluation Report</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm">{selectedEvaluation.report.summary}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold flex items-center space-x-2 mb-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Strengths</span>
                    </h4>
                    <ul className="space-y-1">
                      {selectedEvaluation.report.strengths.map((strength, index) => (
                        <li key={index} className="text-sm text-green-700 flex items-start space-x-2">
                          <span className="text-green-600 mt-1">•</span>
                          <span>{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold flex items-center space-x-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span>Areas for Improvement</span>
                    </h4>
                    <ul className="space-y-1">
                      {selectedEvaluation.report.weaknesses.map((weakness, index) => (
                        <li key={index} className="text-sm text-yellow-700 flex items-start space-x-2">
                          <span className="text-yellow-600 mt-1">•</span>
                          <span>{weakness}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Recommendations</h4>
                  <ul className="space-y-1">
                    {selectedEvaluation.recommendations.map((rec, index) => (
                      <li key={index} className="text-sm text-blue-700 flex items-start space-x-2">
                        <span className="text-blue-600 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Benchmarks Tab */}
        <TabsContent value="benchmarks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Standard Benchmarks</CardTitle>
                <CardDescription>
                  Performance across various evaluation datasets
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={benchmarkData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="score" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Core Metrics</CardTitle>
                <CardDescription>
                  Classification and generation metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={metricsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Detailed Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Classification Metrics</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Accuracy:</span>
                      <span>{(selectedEvaluation.customMetrics.accuracy * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Precision:</span>
                      <span>{(selectedEvaluation.customMetrics.precision * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Recall:</span>
                      <span>{(selectedEvaluation.customMetrics.recall * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>F1 Score:</span>
                      <span>{(selectedEvaluation.customMetrics.f1Score * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Generation Metrics</p>
                  <div className="space-y-1 text-sm">
                    {selectedEvaluation.customMetrics.bleuScore && (
                      <div className="flex justify-between">
                        <span>BLEU Score:</span>
                        <span>{selectedEvaluation.customMetrics.bleuScore.toFixed(1)}</span>
                      </div>
                    )}
                    {selectedEvaluation.customMetrics.rougeScore && (
                      <div className="flex justify-between">
                        <span>ROUGE-1:</span>
                        <span>{(selectedEvaluation.customMetrics.rougeScore.rouge1 * 100).toFixed(1)}%</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Loss:</span>
                      <span>{selectedEvaluation.customMetrics.loss.toFixed(3)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Perplexity:</span>
                      <span>{selectedEvaluation.customMetrics.perplexity?.toFixed(1)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Benchmark Details</p>
                  <div className="space-y-1 text-sm">
                    {Object.entries(selectedEvaluation.standardBenchmarks).map(([name, score]) => (
                      <div key={name} className="flex justify-between">
                        <span>{name}:</span>
                        <span>{score.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bias & Fairness Tab */}
        <TabsContent value="bias" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Fairness Metrics Radar</CardTitle>
                <CardDescription>
                  Comprehensive fairness assessment across different dimensions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={biasData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar
                      name="Fairness Score"
                      dataKey="value"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.3}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Bias Analysis Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Demographic Parity</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.biasAnalysis.demographicParity * 100)}>
                      {(selectedEvaluation.biasAnalysis.demographicParity * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.biasAnalysis.demographicParity * 100} />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Equalized Odds</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.biasAnalysis.equalizedOdds * 100)}>
                      {(selectedEvaluation.biasAnalysis.equalizedOdds * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.biasAnalysis.equalizedOdds * 100} />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Calibration</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.biasAnalysis.calibration * 100)}>
                      {(selectedEvaluation.biasAnalysis.calibration * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.biasAnalysis.calibration * 100} />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Individual Fairness</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.biasAnalysis.individualFairness * 100)}>
                      {(selectedEvaluation.biasAnalysis.individualFairness * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.biasAnalysis.individualFairness * 100} />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Counterfactual Fairness</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.biasAnalysis.counterfactualFairness * 100)}>
                      {(selectedEvaluation.biasAnalysis.counterfactualFairness * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.biasAnalysis.counterfactualFairness * 100} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Robustness Tab */}
        <TabsContent value="robustness" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Robustness Metrics</CardTitle>
                <CardDescription>
                  Model stability under various adversarial conditions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Adversarial Accuracy</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.robustnessAnalysis.adversarialAccuracy * 100)}>
                      {(selectedEvaluation.robustnessAnalysis.adversarialAccuracy * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.robustnessAnalysis.adversarialAccuracy * 100} />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Perturbation Stability</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.robustnessAnalysis.perturbationStability * 100)}>
                      {(selectedEvaluation.robustnessAnalysis.perturbationStability * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.robustnessAnalysis.perturbationStability * 100} />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Noise Robustness</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.robustnessAnalysis.noiseRobustness * 100)}>
                      {(selectedEvaluation.robustnessAnalysis.noiseRobustness * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.robustnessAnalysis.noiseRobustness * 100} />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Domain Shift</span>
                    <Badge className={getScoreBadgeColor(selectedEvaluation.robustnessAnalysis.domainShift * 100)}>
                      {(selectedEvaluation.robustnessAnalysis.domainShift * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Progress value={selectedEvaluation.robustnessAnalysis.domainShift * 100} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Adversarial Test Results</CardTitle>
                <CardDescription>
                  Performance under various attack scenarios
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-red-600" />
                      <span className="text-sm font-medium">Fast Gradient Sign Method</span>
                    </div>
                    <span className="text-sm font-bold text-red-700">
                      {(selectedEvaluation.robustnessAnalysis.adversarialAccuracy * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-medium">C&W Attack</span>
                    </div>
                    <span className="text-sm font-bold text-orange-700">
                      {(selectedEvaluation.robustnessAnalysis.perturbationStability * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm font-medium">Gaussian Noise</span>
                    </div>
                    <span className="text-sm font-bold text-yellow-700">
                      {(selectedEvaluation.robustnessAnalysis.noiseRobustness * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium">Domain Adaptation</span>
                    </div>
                    <span className="text-sm font-bold text-green-700">
                      {(selectedEvaluation.robustnessAnalysis.domainShift * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Explainability Tab */}
        <TabsContent value="explainability" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Eye className="h-5 w-5" />
                  <span>Feature Importance</span>
                </CardTitle>
                <CardDescription>
                  Key factors influencing model predictions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart 
                    data={Object.entries(selectedEvaluation.explainabilityData.featureImportance)
                      .map(([feature, importance]) => ({ feature, importance: importance * 100 }))
                      .sort((a, b) => b.importance - a.importance)
                      .slice(0, 8)
                    }
                    layout="horizontal"
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="feature" type="category" width={80} />
                    <Tooltip />
                    <Bar dataKey="importance" fill="#f59e0b" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>LIME Explanation</CardTitle>
                <CardDescription>
                  Local interpretable model-agnostic explanations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedEvaluation.explainabilityData.limeExplanation ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Confidence Score</span>
                      <Badge className={getScoreBadgeColor(selectedEvaluation.explainabilityData.limeExplanation.confidence * 100)}>
                        {(selectedEvaluation.explainabilityData.limeExplanation.confidence * 100).toFixed(1)}%
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold">Top Feature Contributions</h4>
                      {Object.entries(selectedEvaluation.explainabilityData.limeExplanation.featureContributions)
                        .sort(([,a], [,b]) => Math.abs(b) - Math.abs(a))
                        .map(([feature, contribution]) => (
                          <div key={feature} className="flex items-center justify-between">
                            <span className="text-sm">{feature}</span>
                            <div className="flex items-center space-x-2">
                              <Progress 
                                value={Math.abs(contribution) * 100} 
                                className="w-20"
                              />
                              <span className="text-sm w-16 text-right">
                                {contribution > 0 ? '+' : ''}{(contribution * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No LIME explanations available</p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>SHAP Values</CardTitle>
              <CardDescription>
                Shapley Additive Explanations for feature attributions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedEvaluation.explainabilityData.shapValues ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">
                        {selectedEvaluation.explainabilityData.shapValues.slice(0, 5).reduce((a, b) => a + b, 0).toFixed(3)}
                      </p>
                      <p className="text-xs text-muted-foreground">Average Impact</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">
                        {Math.max(...selectedEvaluation.explainabilityData.shapValues).toFixed(3)}
                      </p>
                      <p className="text-xs text-muted-foreground">Max Impact</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">
                        {Math.min(...selectedEvaluation.explainabilityData.shapValues).toFixed(3)}
                      </p>
                      <p className="text-xs text-muted-foreground">Min Impact</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">
                        {selectedEvaluation.explainabilityData.shapValues.length}
                      </p>
                      <p className="text-xs text-muted-foreground">Features</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No SHAP values available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stress Tests Tab */}
        <TabsContent value="stress" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>Performance Metrics</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <Cpu className="h-4 w-4" />
                      <span className="text-sm font-medium">Memory Usage</span>
                    </div>
                    <span className="text-sm font-bold">{selectedEvaluation.stressTestResults.memoryUsage.toFixed(0)} MB</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm font-medium">Inference Time</span>
                    </div>
                    <span className="text-sm font-bold">{selectedEvaluation.stressTestResults.inferenceTime.toFixed(0)} ms</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <Database className="h-4 w-4" />
                      <span className="text-sm font-medium">Throughput</span>
                    </div>
                    <span className="text-sm font-bold">{selectedEvaluation.stressTestResults.throughput.toFixed(0)} req/s</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-sm font-medium">Error Rate</span>
                    </div>
                    <span className="text-sm font-bold">{(selectedEvaluation.stressTestResults.errorRate * 100).toFixed(2)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resource Utilization</CardTitle>
                <CardDescription>
                  System resource usage during evaluation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={resourceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Edge Case Handling</CardTitle>
              <CardDescription>
                Model performance under unusual input conditions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(selectedEvaluation.stressTestResults.edgeCases).map(([caseType, errorRate]) => (
                  <div key={caseType} className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-800">
                      {(errorRate * 100).toFixed(3)}%
                    </p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {caseType.replace(/([A-Z])/g, ' $1').toLowerCase()}
                    </p>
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

export default EvaluationDashboard;