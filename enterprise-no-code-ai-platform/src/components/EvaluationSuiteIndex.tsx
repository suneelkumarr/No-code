import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Brain,
  Target,
  Shield,
  Zap,
  Eye,
  BarChart3,
  CheckCircle,
  ArrowRight,
  Play,
  Settings,
  History,
  Download
} from 'lucide-react';

const EvaluationSuiteIndex: React.FC = () => {
  const features = [
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: "Standard Benchmarks",
      description: "ImageNet, GLUE, SuperGLUE, MMLU, HellaSwag, WMT14",
      status: "Available",
      progress: 100
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: "Custom Metrics",
      description: "Accuracy, Precision, Recall, F1, BLEU, ROUGE, Perplexity",
      status: "Available",
      progress: 100
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Bias & Fairness",
      description: "Demographic Parity, Equalized Odds, Calibration, Individual Fairness",
      status: "Available",
      progress: 100
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Robustness Testing",
      description: "FGSM, PGD, C&W attacks, noise robustness, domain shift",
      status: "Available",
      progress: 100
    },
    {
      icon: <Eye className="h-6 w-6" />,
      title: "Explainability",
      description: "SHAP, LIME, Attention weights, feature importance",
      status: "Available",
      progress: 100
    },
    {
      icon: <Settings className="h-6 w-6" />,
      title: "Stress Testing",
      description: "Load testing, edge cases, resource monitoring",
      status: "Available",
      progress: 100
    }
  ];

  const benchmarks = [
    { name: "ImageNet", task: "Image Classification", metrics: "Accuracy, F1-Score" },
    { name: "GLUE", task: "Language Understanding", metrics: "Accuracy, F1, MCC" },
    { name: "SuperGLUE", task: "Advanced NLU", metrics: "Accuracy, F1, EM" },
    { name: "MMLU", task: "Multi-task Learning", metrics: "Accuracy, F1" },
    { name: "HellaSwag", task: "Commonsense Reasoning", metrics: "Accuracy" },
    { name: "WMT14", task: "Machine Translation", metrics: "BLEU, chrF, TER" }
  ];

  const providers = [
    { name: "OpenAI", models: ["GPT-4", "GPT-3.5", "DALL-E"], supported: true },
    { name: "Anthropic", models: ["Claude-3-Opus", "Claude-3-Sonnet"], supported: true },
    { name: "HuggingFace", models: ["Transformers", "Diffusion"], supported: true },
    { name: "Google", models: ["Gemini", "PaLM"], supported: true },
    { name: "Meta", models: ["LLaMA", "OPT"], supported: true }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-blue-600 p-4 rounded-full">
                <Brain className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              AI Model Evaluation & Benchmarking Suite
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Comprehensive evaluation platform for AI models with bias detection, 
              robustness testing, explainability, and automated reporting
            </p>
            <div className="flex justify-center space-x-4">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <Play className="h-5 w-5 mr-2" />
                Start Evaluation
              </Button>
              <Button variant="outline" size="lg">
                <Download className="h-5 w-5 mr-2" />
                Download Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Features Overview */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Complete Evaluation Suite</h2>
            <p className="text-gray-600">Everything you need to thoroughly evaluate and benchmark AI models</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="text-blue-600">{feature.icon}</div>
                    <div>
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                      <Badge variant="secondary" className="mt-1">{feature.status}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="mb-4">{feature.description}</CardDescription>
                  <Progress value={feature.progress} className="h-2" />
                  <p className="text-sm text-muted-foreground mt-2">Implementation: {feature.progress}%</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Benchmarks Section */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Supported Benchmarks</h2>
            <p className="text-gray-600">Industry-standard evaluation datasets across multiple domains</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {benchmarks.map((benchmark, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg">{benchmark.name}</h3>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{benchmark.task}</p>
                  <p className="text-xs text-gray-500">Metrics: {benchmark.metrics}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Provider Support */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Provider Support</h2>
            <p className="text-gray-600">Integrated support for major AI model providers</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {providers.map((provider, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {provider.name}
                    {provider.supported && <CheckCircle className="h-5 w-5 text-green-600" />}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {provider.models.map((model, modelIndex) => (
                      <Badge key={modelIndex} variant="outline" className="mr-2 mb-2">
                        {model}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Architecture Overview */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">System Architecture</h2>
            <p className="text-gray-600">Modular, scalable design for comprehensive evaluation</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Backend Components */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>Backend Services</span>
                </CardTitle>
                <CardDescription>
                  Core evaluation engine and API services
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <span className="text-sm">Model Evaluation Service</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <span className="text-sm">Benchmark Engine</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                    <span className="text-sm">Bias Analysis Module</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                    <span className="text-sm">Robustness Testing</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                    <span className="text-sm">Explainability Engine</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                    <span className="text-sm">Report Generator</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Frontend Components */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Frontend Dashboard</span>
                </CardTitle>
                <CardDescription>
                  Interactive evaluation interface and visualization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <span className="text-sm">Configuration Panel</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <span className="text-sm">Results Dashboard</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                    <span className="text-sm">Evaluation History</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                    <span className="text-sm">Comparison Tools</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                    <span className="text-sm">Visual Charts</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                    <span className="text-sm">Report Export</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Quick Start Guide */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Quick Start</h2>
            <p className="text-gray-600">Get started with comprehensive model evaluation in minutes</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="bg-blue-100 p-3 rounded-full w-fit mx-auto mb-4">
                  <Settings className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>1. Configure</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Set up your model parameters, select benchmarks, and configure testing options
                </p>
                <Button variant="outline" className="w-full">
                  Configure Now <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="bg-green-100 p-3 rounded-full w-fit mx-auto mb-4">
                  <Play className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>2. Evaluate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Run comprehensive evaluation with real-time progress tracking
                </p>
                <Button variant="outline" className="w-full">
                  Start Evaluation <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="bg-purple-100 p-3 rounded-full w-fit mx-auto mb-4">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>3. Analyze</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Review detailed results, insights, and automated recommendations
                </p>
                <Button variant="outline" className="w-full">
                  View Results <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Statistics */}
        <section className="bg-white rounded-xl p-8 shadow-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl font-bold text-blue-600">10+</p>
              <p className="text-gray-600">Benchmark Datasets</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-green-600">15+</p>
              <p className="text-gray-600">Evaluation Metrics</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-purple-600">5+</p>
              <p className="text-gray-600">AI Providers</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-red-600">99%</p>
              <p className="text-gray-600">Accuracy</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default EvaluationSuiteIndex;