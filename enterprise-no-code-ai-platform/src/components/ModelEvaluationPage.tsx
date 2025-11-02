import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import EvaluationConfigPanel from './evaluation/EvaluationConfigPanel';
import EvaluationDashboard from './evaluation/EvaluationDashboard';
import EvaluationHistory from './evaluation/EvaluationHistory';
import { evaluationAPI, EvaluationConfig, EvaluationResult } from '@/services/evaluationAPI';
import {
  Brain,
  Settings,
  BarChart3,
  History,
  Play,
  Pause,
  CheckCircle,
  AlertTriangle,
  Clock,
  Zap,
  Target,
  Shield,
  Eye,
  Download,
  Upload
} from 'lucide-react';

interface EvaluationStatus {
  status: 'idle' | 'configuring' | 'running' | 'completed' | 'failed';
  currentEvaluation?: EvaluationResult;
  progress: number;
  message: string;
  estimatedTimeRemaining?: number;
}

const ModelEvaluationPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('config');
  const [evaluationStatus, setEvaluationStatus] = useState<EvaluationStatus>({
    status: 'idle',
    progress: 0,
    message: 'Ready to start evaluation'
  });
  const [currentConfig, setCurrentConfig] = useState<EvaluationConfig | null>(null);
  const [recentEvaluations, setRecentEvaluations] = useState<EvaluationResult[]>([]);

  const handleConfigChange = (config: EvaluationConfig) => {
    setCurrentConfig(config);
  };

  const handleStartEvaluation = async () => {
    if (!currentConfig) {
      alert('Please configure evaluation settings first');
      return;
    }

    try {
      setEvaluationStatus({
        status: 'running',
        progress: 0,
        message: 'Starting evaluation...'
      });

      // Start evaluation via API
      const response = await evaluationAPI.startEvaluation(currentConfig);
      const evaluationId = response.evaluationId;

      // Simulate progress updates (in real implementation, would use WebSocket or polling)
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += Math.random() * 15 + 5; // Random progress increments
        
        if (progress >= 100) {
          progress = 100;
          clearInterval(progressInterval);
          
          // Simulate completion with mock result
          const mockResult: EvaluationResult = {
            id: evaluationId,
            timestamp: new Date(),
            metadata: {
              name: currentConfig.modelConfig.modelName,
              version: '1.0.0',
              provider: currentConfig.modelConfig.provider,
              modelType: 'text-generation',
              parameters: 175000000000,
              trainingData: 'Common Crawl, Books, WebText',
              capabilities: ['text-generation', 'reasoning', 'coding']
            },
            config: currentConfig,
            standardBenchmarks: {
              'GLUE': 85 + Math.random() * 10,
              'SuperGLUE': 80 + Math.random() * 10,
              'MMLU': 75 + Math.random() * 10,
              'HellaSwag': 82 + Math.random() * 8
            },
            customMetrics: {
              accuracy: 0.8 + Math.random() * 0.15,
              precision: 0.82 + Math.random() * 0.12,
              recall: 0.78 + Math.random() * 0.17,
              f1Score: 0.8 + Math.random() * 0.15,
              loss: 0.2 + Math.random() * 0.1,
              perplexity: 12 + Math.random() * 8,
              bleuScore: 25 + Math.random() * 10,
              rougeScore: {
                rouge1: 0.7 + Math.random() * 0.2,
                rouge2: 0.55 + Math.random() * 0.25,
                rougeL: 0.65 + Math.random() * 0.2
              }
            },
            biasAnalysis: {
              demographicParity: 0.85 + Math.random() * 0.1,
              equalizedOdds: 0.82 + Math.random() * 0.12,
              calibration: 0.88 + Math.random() * 0.08,
              individualFairness: 0.8 + Math.random() * 0.15,
              counterfactualFairness: 0.78 + Math.random() * 0.17
            },
            robustnessAnalysis: {
              adversarialAccuracy: 0.7 + Math.random() * 0.2,
              perturbationStability: 0.82 + Math.random() * 0.13,
              noiseRobustness: 0.75 + Math.random() * 0.18,
              domainShift: 0.78 + Math.random() * 0.17
            },
            explainabilityData: {
              featureImportance: {
                'context_length': 0.2 + Math.random() * 0.1,
                'token_type': 0.15 + Math.random() * 0.08,
                'attention_heads': 0.12 + Math.random() * 0.06,
                'embedding_dim': 0.1 + Math.random() * 0.05,
                'layer_depth': 0.08 + Math.random() * 0.04,
                'dropout_rate': 0.06 + Math.random() * 0.03,
                'learning_rate': 0.05 + Math.random() * 0.025,
                'batch_size': 0.04 + Math.random() * 0.02
              },
              limeExplanation: {
                featureContributions: {
                  'context_length': 0.12 + Math.random() * 0.08,
                  'token_type': 0.1 + Math.random() * 0.06,
                  'attention_heads': 0.08 + Math.random() * 0.05
                },
                confidence: 0.85 + Math.random() * 0.1
              }
            },
            stressTestResults: {
              memoryUsage: 2500 + Math.random() * 800,
              inferenceTime: 120 + Math.random() * 80,
              throughput: 1000 + Math.random() * 500,
              errorRate: Math.random() * 0.02,
              resourceUtilization: {
                cpu: 60 + Math.random() * 25,
                memory: 70 + Math.random() * 20,
                gpu: 55 + Math.random() * 30
              },
              edgeCases: {
                emptyInput: Math.random() * 0.005,
                veryLongInput: Math.random() * 0.015,
                specialCharacters: Math.random() * 0.01,
                outOfVocabulary: Math.random() * 0.02
              }
            },
            overallScore: 75 + Math.random() * 20,
            recommendations: [
              'Model performance is within acceptable ranges',
              'Consider fine-tuning for improved bias metrics',
              'Adversarial robustness could be enhanced'
            ],
            report: {
              summary: `Evaluation completed for ${currentConfig.modelConfig.modelName}. Overall score: ${(75 + Math.random() * 20).toFixed(1)}/100`,
              strengths: [
                'Good baseline performance across benchmarks',
                'Acceptable fairness metrics',
                'Reasonable inference speed'
              ],
              weaknesses: [
                'Could improve adversarial robustness',
                'Some bias concerns in demographic parity'
              ],
              recommendations: [
                'Consider adversarial training for better robustness',
                'Implement bias mitigation techniques',
                'Fine-tune on more diverse datasets'
              ]
            }
          };

          setRecentEvaluations(prev => [mockResult, ...prev]);
          
          setEvaluationStatus({
            status: 'completed',
            currentEvaluation: mockResult,
            progress: 100,
            message: 'Evaluation completed successfully!'
          });

          // Switch to results tab
          setTimeout(() => setActiveTab('results'), 2000);
        } else {
          const messages = [
            'Initializing model...',
            'Loading test datasets...',
            'Running standard benchmarks...',
            'Computing custom metrics...',
            'Analyzing bias and fairness...',
            'Testing robustness...',
            'Generating explanations...',
            'Running stress tests...',
            'Finalizing results...'
          ];
          
          const messageIndex = Math.floor((progress / 100) * messages.length);
          const currentMessage = messages[Math.min(messageIndex, messages.length - 1)];

          setEvaluationStatus({
            status: 'running',
            progress: Math.min(progress, 95),
            message: currentMessage,
            estimatedTimeRemaining: Math.max(1, Math.ceil((100 - progress) / 10))
          });
        }
      }, 1500);

    } catch (error) {
      setEvaluationStatus({
        status: 'failed',
        progress: 0,
        message: `Evaluation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    }
  };

  const getStatusIcon = () => {
    switch (evaluationStatus.status) {
      case 'running':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = () => {
    switch (evaluationStatus.status) {
      case 'running':
        return 'text-blue-600';
      case 'completed':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Brain className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">AI Model Evaluation Suite</h1>
                <p className="text-sm text-gray-500">Comprehensive benchmarking and analysis platform</p>
              </div>
            </div>
            
            {/* Evaluation Status */}
            {evaluationStatus.status !== 'idle' && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  {getStatusIcon()}
                  <span className={`text-sm font-medium ${getStatusColor()}`}>
                    {evaluationStatus.status === 'running' ? 'Evaluating...' : 
                     evaluationStatus.status.charAt(0).toUpperCase() + evaluationStatus.status.slice(1)}
                  </span>
                </div>
                {evaluationStatus.status === 'running' && (
                  <div className="w-32">
                    <Progress value={evaluationStatus.progress} className="h-2" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Banner for Running Evaluation */}
      {evaluationStatus.status === 'running' && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <div>
                  <p className="text-sm font-medium text-blue-900">{evaluationStatus.message}</p>
                  <p className="text-xs text-blue-700">
                    Progress: {evaluationStatus.progress.toFixed(0)}% 
                    {evaluationStatus.estimatedTimeRemaining && 
                      ` • ${evaluationStatus.estimatedTimeRemaining} min remaining`
                    }
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Pause className="h-4 w-4 mr-2" />
                Pause
              </Button>
            </div>
            <Progress value={evaluationStatus.progress} className="mt-2" />
          </div>
        </div>
      )}

      {/* Success/Error Messages */}
      {evaluationStatus.status === 'completed' && evaluationStatus.currentEvaluation && (
        <div className="bg-green-50 border-b border-green-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-green-900">Evaluation Completed Successfully!</p>
                  <p className="text-xs text-green-700">
                    Overall Score: {evaluationStatus.currentEvaluation.overallScore.toFixed(1)}/100
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setActiveTab('results')}
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  View Results
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {evaluationStatus.status === 'failed' && (
        <div className="bg-red-50 border-b border-red-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <p className="text-sm font-medium text-red-900">{evaluationStatus.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="config" className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Configuration</span>
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Results</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center space-x-2">
              <History className="h-4 w-4" />
              <span>History</span>
            </TabsTrigger>
          </TabsList>

          {/* Configuration Tab */}
          <TabsContent value="config">
            <EvaluationConfigPanel
              onConfigChange={handleConfigChange}
              onStartEvaluation={handleStartEvaluation}
              isRunning={evaluationStatus.status === 'running'}
            />
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results">
            {evaluationStatus.currentEvaluation ? (
              <EvaluationDashboard />
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Evaluation Results</h3>
                    <p className="text-gray-500 mb-4">
                      Run an evaluation to see detailed results and analysis.
                    </p>
                    <Button onClick={() => setActiveTab('config')}>
                      <Play className="h-4 w-4 mr-2" />
                      Start Evaluation
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <EvaluationHistory />
          </TabsContent>
        </Tabs>
      </div>

      {/* Quick Stats Sidebar */}
      {recentEvaluations.length > 0 && (
        <div className="fixed right-4 top-20 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-40">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Quick Stats</h3>
              <Badge variant="secondary">{recentEvaluations.length} evaluations</Badge>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Latest Score</span>
                <span className="font-semibold">
                  {recentEvaluations[0].overallScore.toFixed(1)}/100
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Best Score</span>
                <span className="font-semibold">
                  {Math.max(...recentEvaluations.map(e => e.overallScore)).toFixed(1)}/100
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Average Score</span>
                <span className="font-semibold">
                  {(recentEvaluations.reduce((sum, e) => sum + e.overallScore, 0) / recentEvaluations.length).toFixed(1)}/100
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Recent Evaluations</h4>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {recentEvaluations.slice(0, 3).map((evaluation) => (
                  <div key={evaluation.id} className="flex justify-between items-center text-xs">
                    <span className="text-gray-600 truncate">{evaluation.metadata.name}</span>
                    <span className="font-medium">{evaluation.overallScore.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelEvaluationPage;