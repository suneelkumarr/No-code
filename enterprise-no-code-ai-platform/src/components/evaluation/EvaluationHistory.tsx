import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter
} from 'recharts';
import {
  History,
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Brain,
  Clock,
  Award,
  AlertTriangle,
  CheckCircle,
  MoreVertical,
  BarChart3,
  Compare
} from 'lucide-react';

interface EvaluationHistoryItem {
  id: string;
  timestamp: Date;
  modelName: string;
  provider: string;
  modelType: string;
  overallScore: number;
  benchmarks: Record<string, number>;
  status: 'completed' | 'running' | 'failed';
  duration: number; // in minutes
  configuration: {
    benchmarksUsed: string[];
    testsEnabled: string[];
    sampleSize: number;
  };
}

interface ComparisonData {
  eval1: EvaluationHistoryItem;
  eval2: EvaluationHistoryItem;
  metrics: string[];
}

const EvaluationHistory: React.FC = () => {
  const [evaluations, setEvaluations] = useState<EvaluationHistoryItem[]>([]);
  const [filteredEvaluations, setFilteredEvaluations] = useState<EvaluationHistoryItem[]>([]);
  const [selectedEvaluation, setSelectedEvaluation] = useState<EvaluationHistoryItem | null>(null);
  const [comparisonData, setComparisonData] = useState<ComparisonData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'timestamp' | 'score' | 'model'>('timestamp');
  const [filterBy, setFilterBy] = useState<'all' | 'completed' | 'running' | 'failed'>('all');
  const [selectedForComparison, setSelectedForComparison] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading evaluation history
    setTimeout(() => {
      const mockEvaluations: EvaluationHistoryItem[] = [
        {
          id: 'eval_1234567890_abc123def',
          timestamp: new Date('2025-10-30T10:30:00'),
          modelName: 'GPT-4-Claude-Hybrid',
          provider: 'OpenAI',
          modelType: 'text-generation',
          overallScore: 82.4,
          benchmarks: {
            'GLUE': 87.5,
            'SuperGLUE': 82.3,
            'MMLU': 76.8,
            'HellaSwag': 84.2
          },
          status: 'completed',
          duration: 35,
          configuration: {
            benchmarksUsed: ['GLUE', 'SuperGLUE', 'MMLU', 'HellaSwag'],
            testsEnabled: ['bias', 'robustness', 'explainability', 'stress'],
            sampleSize: 1000
          }
        },
        {
          id: 'eval_1234567891_def456ghi',
          timestamp: new Date('2025-10-29T14:15:00'),
          modelName: 'Claude-3-Sonnet-Optimized',
          provider: 'Anthropic',
          modelType: 'text-generation',
          overallScore: 79.1,
          benchmarks: {
            'GLUE': 85.2,
            'SuperGLUE': 79.8,
            'MMLU': 73.4,
            'HellaSwag': 81.9
          },
          status: 'completed',
          duration: 42,
          configuration: {
            benchmarksUsed: ['GLUE', 'SuperGLUE', 'MMLU', 'HellaSwag'],
            testsEnabled: ['bias', 'robustness', 'explainability'],
            sampleSize: 800
          }
        },
        {
          id: 'eval_1234567892_ghi789jkl',
          timestamp: new Date('2025-10-28T09:45:00'),
          modelName: 'Mistral-7B-Instruct',
          provider: 'HuggingFace',
          modelType: 'text-generation',
          overallScore: 74.8,
          benchmarks: {
            'GLUE': 78.3,
            'SuperGLUE': 71.2,
            'MMLU': 68.9,
            'HellaSwag': 76.4
          },
          status: 'completed',
          duration: 28,
          configuration: {
            benchmarksUsed: ['GLUE', 'SuperGLUE', 'MMLU', 'HellaSwag'],
            testsEnabled: ['bias', 'robustness'],
            sampleSize: 600
          }
        },
        {
          id: 'eval_1234567893_jkl012mno',
          timestamp: new Date('2025-10-27T16:20:00'),
          modelName: 'Llama-2-70B-Chat',
          provider: 'Meta',
          modelType: 'text-generation',
          overallScore: 80.7,
          benchmarks: {
            'GLUE': 84.1,
            'SuperGLUE': 78.6,
            'MMLU': 75.2,
            'HellaSwag': 82.9
          },
          status: 'completed',
          duration: 55,
          configuration: {
            benchmarksUsed: ['GLUE', 'SuperGLUE', 'MMLU', 'HellaSwag'],
            testsEnabled: ['bias', 'robustness', 'explainability', 'stress'],
            sampleSize: 1200
          }
        },
        {
          id: 'eval_1234567894_mno345pqr',
          timestamp: new Date('2025-10-26T11:00:00'),
          modelName: 'Gemini-Pro-Enhanced',
          provider: 'Google',
          modelType: 'multimodal',
          overallScore: 86.3,
          benchmarks: {
            'GLUE': 89.7,
            'SuperGLUE': 84.1,
            'MMLU': 82.5,
            'HellaSwag': 87.2
          },
          status: 'completed',
          duration: 48,
          configuration: {
            benchmarksUsed: ['GLUE', 'SuperGLUE', 'MMLU', 'HellaSwag'],
            testsEnabled: ['bias', 'robustness', 'explainability', 'stress'],
            sampleSize: 1500
          }
        },
        {
          id: 'eval_1234567895_pqr678stu',
          timestamp: new Date('2025-10-25T13:30:00'),
          modelName: 'Custom-ResNet-50',
          provider: 'Custom',
          modelType: 'image-classification',
          overallScore: 91.2,
          benchmarks: {
            'ImageNet': 92.1,
            'CIFAR-10': 94.8,
            'CIFAR-100': 88.7
          },
          status: 'completed',
          duration: 25,
          configuration: {
            benchmarksUsed: ['ImageNet', 'CIFAR-10', 'CIFAR-100'],
            testsEnabled: ['bias', 'robustness', 'explainability'],
            sampleSize: 2000
          }
        }
      ];
      
      setEvaluations(mockEvaluations);
      setFilteredEvaluations(mockEvaluations);
      setIsLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    // Apply filters and search
    let filtered = [...evaluations];

    // Filter by status
    if (filterBy !== 'all') {
      filtered = filtered.filter(eval => eval.status === filterBy);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(eval => 
        eval.modelName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eval.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eval.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.overallScore - a.overallScore;
        case 'model':
          return a.modelName.localeCompare(b.modelName);
        case 'timestamp':
        default:
          return b.timestamp.getTime() - a.timestamp.getTime();
      }
    });

    setFilteredEvaluations(filtered);
  }, [evaluations, searchTerm, sortBy, filterBy]);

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'running':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>;
      case 'failed':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  const handleComparison = () => {
    if (selectedForComparison.length === 2) {
      const eval1 = evaluations.find(e => e.id === selectedForComparison[0]);
      const eval2 = evaluations.find(e => e.id === selectedForComparison[1]);
      
      if (eval1 && eval2) {
        setComparisonData({
          eval1,
          eval2,
          metrics: ['overallScore', ...Object.keys(eval1.benchmarks), 'duration', 'sampleSize']
        });
      }
    }
  };

  const deleteEvaluation = (id: string) => {
    setEvaluations(prev => prev.filter(eval => eval.id !== id));
  };

  const exportEvaluations = () => {
    const dataStr = JSON.stringify(filteredEvaluations, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `evaluation-history-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Prepare data for charts
  const scoreTrendData = evaluations
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    .map((eval, index) => ({
      index: index + 1,
      score: eval.overallScore,
      model: eval.modelName,
      date: eval.timestamp.toLocaleDateString()
    }));

  const modelComparisonData = filteredEvaluations.map(eval => ({
    name: eval.modelName.length > 15 ? eval.modelName.substring(0, 15) + '...' : eval.modelName,
    score: eval.overallScore,
    provider: eval.provider
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Evaluation History</h1>
          <p className="text-muted-foreground">
            Track and compare model evaluation results over time
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={exportEvaluations}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          {selectedForComparison.length === 2 && (
            <Button onClick={handleComparison} className="bg-blue-600 hover:bg-blue-700">
              <Compare className="h-4 w-4 mr-2" />
              Compare Selected
            </Button>
          )}
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search evaluations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            
            <Select value={filterBy} onValueChange={(value: any) => setFilterBy(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="timestamp">Date</SelectItem>
                <SelectItem value="score">Score</SelectItem>
                <SelectItem value="model">Model</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Evaluations</p>
                <p className="text-2xl font-bold">{evaluations.length}</p>
              </div>
              <History className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Average Score</p>
                <p className="text-2xl font-bold">
                  {(evaluations.reduce((sum, eval) => sum + eval.overallScore, 0) / evaluations.length).toFixed(1)}
                </p>
              </div>
              <Award className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Best Score</p>
                <p className="text-2xl font-bold text-green-600">
                  {Math.max(...evaluations.map(e => e.overallScore)).toFixed(1)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold">
                  {((evaluations.filter(e => e.status === 'completed').length / evaluations.length) * 100).toFixed(0)}%
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Evaluation Results</CardTitle>
              <CardDescription>
                Detailed list of all model evaluations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {filteredEvaluations.map((evaluation) => (
                    <div 
                      key={evaluation.id} 
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={selectedForComparison.includes(evaluation.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedForComparison(prev => 
                                prev.length < 2 ? [...prev, evaluation.id] : prev
                              );
                            } else {
                              setSelectedForComparison(prev => 
                                prev.filter(id => id !== evaluation.id)
                              );
                            }
                          }}
                          disabled={!selectedForComparison.includes(evaluation.id) && selectedForComparison.length >= 2}
                        />
                        {getStatusIcon(evaluation.status)}
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold">{evaluation.modelName}</h4>
                            <Badge variant="outline">{evaluation.provider}</Badge>
                            <Badge className={getScoreBadgeColor(evaluation.overallScore)}>
                              {evaluation.overallScore.toFixed(1)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {evaluation.timestamp.toLocaleDateString()} • {evaluation.duration}min • {evaluation.modelType}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {evaluation.configuration.benchmarksUsed.slice(0, 3).map(benchmark => (
                              <Badge key={benchmark} variant="secondary" className="text-xs">
                                {benchmark}
                              </Badge>
                            ))}
                            {evaluation.configuration.benchmarksUsed.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{evaluation.configuration.benchmarksUsed.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedEvaluation(evaluation)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => setSelectedEvaluation(evaluation)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => deleteEvaluation(evaluation.id)}>
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Score Trends Over Time</CardTitle>
                <CardDescription>
                  Model performance evolution across evaluations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={scoreTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="index" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value, name) => [value, 'Score']}
                      labelFormatter={(label) => `Evaluation #${label}`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ fill: '#3b82f6' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Comparison</CardTitle>
                <CardDescription>
                  Overall scores by model
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={modelComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="score" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-4">
          {comparisonData ? (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Model Comparison: {comparisonData.eval1.modelName} vs {comparisonData.eval2.modelName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <h3 className="font-semibold">{comparisonData.eval1.modelName}</h3>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span>Provider:</span>
                          <span>{comparisonData.eval1.provider}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Overall Score:</span>
                          <span className={getScoreColor(comparisonData.eval1.overallScore)}>
                            {comparisonData.eval1.overallScore.toFixed(1)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duration:</span>
                          <span>{comparisonData.eval1.duration} min</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Sample Size:</span>
                          <span>{comparisonData.eval1.configuration.sampleSize}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-semibold">{comparisonData.eval2.modelName}</h3>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span>Provider:</span>
                          <span>{comparisonData.eval2.provider}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Overall Score:</span>
                          <span className={getScoreColor(comparisonData.eval2.overallScore)}>
                            {comparisonData.eval2.overallScore.toFixed(1)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duration:</span>
                          <span>{comparisonData.eval2.duration} min</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Sample Size:</span>
                          <span>{comparisonData.eval2.configuration.sampleSize}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Benchmark Comparison</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="eval1" fill="#3b82f6" name={comparisonData.eval1.modelName} />
                        <Bar dataKey="eval2" fill="#10b981" name={comparisonData.eval2.modelName} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Performance Radar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={[
                        { metric: 'Overall Score', eval1: comparisonData.eval1.overallScore, eval2: comparisonData.eval2.overallScore },
                        { metric: 'Duration', eval1: 100 - (comparisonData.eval1.duration * 2), eval2: 100 - (comparisonData.eval2.duration * 2) },
                        { metric: 'Sample Size', eval1: Math.min(comparisonData.eval1.configuration.sampleSize / 10, 100), eval2: Math.min(comparisonData.eval2.configuration.sampleSize / 10, 100) },
                      ]}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="metric" />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} />
                        <Radar
                          name={comparisonData.eval1.modelName}
                          dataKey="eval1"
                          stroke="#3b82f6"
                          fill="#3b82f6"
                          fillOpacity={0.3}
                        />
                        <Radar
                          name={comparisonData.eval2.modelName}
                          dataKey="eval2"
                          stroke="#10b981"
                          fill="#10b981"
                          fillOpacity={0.3}
                        />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Compare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Select two evaluations to compare their performance
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Evaluation Details Modal/Sheet */}
      {selectedEvaluation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{selectedEvaluation.modelName}</CardTitle>
              <Button 
                variant="ghost" 
                onClick={() => setSelectedEvaluation(null)}
              >
                ×
              </Button>
            </CardHeader>
            <CardContent className="overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Provider</p>
                    <p className="text-lg">{selectedEvaluation.provider}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Overall Score</p>
                    <p className={`text-lg font-bold ${getScoreColor(selectedEvaluation.overallScore)}`}>
                      {selectedEvaluation.overallScore.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Duration</p>
                    <p className="text-lg">{selectedEvaluation.duration} min</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Sample Size</p>
                    <p className="text-lg">{selectedEvaluation.configuration.sampleSize}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">Benchmark Results</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(selectedEvaluation.benchmarks).map(([benchmark, score]) => (
                      <div key={benchmark} className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium">{benchmark}</p>
                        <p className="text-lg font-bold">{score.toFixed(1)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">Configuration</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Benchmarks Used</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedEvaluation.configuration.benchmarksUsed.map(benchmark => (
                          <Badge key={benchmark} variant="secondary">{benchmark}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Tests Enabled</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedEvaluation.configuration.testsEnabled.map(test => (
                          <Badge key={test} variant="outline">{test}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default EvaluationHistory;