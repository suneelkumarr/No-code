import React, { useState, useEffect } from 'react';

// Define interfaces locally to avoid circular imports
interface EvaluationConfig {
  modelConfig: {
    provider: string;
    modelName: string;
    apiKey?: string;
    maxTokens: number;
    temperature: number;
    batchSize: number;
  };
  benchmarkSuite: string[];
  customMetrics: {
    accuracy: boolean;
    precision: boolean;
    recall: boolean;
    f1Score: boolean;
    bleuScore: boolean;
    rougeScore: boolean;
    perplexity: boolean;
    loss: boolean;
  };
  advancedOptions: {
    enableBiasTesting: boolean;
    enableRobustnessTesting: boolean;
    enableExplainability: boolean;
    enableStressTesting: boolean;
    testDataPath: string;
    sampleSize: number;
    randomSeed: number;
  };
  biasTesting: {
    demographicGroups: string[];
    fairnessMetrics: string[];
    protectedAttributes: string[];
  };
  robustnessTesting: {
    attackTypes: string[];
    perturbationStrength: number;
    noiseLevels: number[];
    adversarialBudget: number;
  };
  explainability: {
    method: 'shap' | 'lime' | 'attention' | 'all';
    featureCount: number;
    sampleSize: number;
    backgroundSize: number;
  };
  stressTesting: {
    loadTypes: string[];
    maxConcurrentUsers: number;
    testDuration: number;
    memoryLimit: number;
    cpuLimit: number;
  };
}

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
  config: any;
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
  stressTestResults: any;
  overallScore: number;
  recommendations: string[];
  report: {
    summary: string;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
  };
}

class EvaluationAPIService {
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
  }

  // Start a new evaluation
  async startEvaluation(config: EvaluationConfig): Promise<{ evaluationId: string; message: string }> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error starting evaluation:', error);
      throw error;
    }
  }

  // Get evaluation status
  async getEvaluationStatus(evaluationId: string): Promise<{ 
    status: 'pending' | 'running' | 'completed' | 'failed';
    progress?: number;
    result?: EvaluationResult;
    error?: string;
  }> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations/${evaluationId}/status`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting evaluation status:', error);
      throw error;
    }
  }

  // Get all evaluations
  async getEvaluations(): Promise<EvaluationResult[]> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching evaluations:', error);
      throw error;
    }
  }

  // Get specific evaluation
  async getEvaluation(evaluationId: string): Promise<EvaluationResult> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations/${evaluationId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching evaluation:', error);
      throw error;
    }
  }

  // Delete evaluation
  async deleteEvaluation(evaluationId: string): Promise<{ message: string }> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations/${evaluationId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error deleting evaluation:', error);
      throw error;
    }
  }

  // Export evaluations
  async exportEvaluations(format: 'json' | 'csv' = 'json'): Promise<Blob> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations/export?format=${format}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('Error exporting evaluations:', error);
      throw error;
    }
  }

  // Get available benchmarks
  async getAvailableBenchmarks(): Promise<Array<{
    name: string;
    task: string;
    description: string;
    metrics: string[];
  }>> {
    try {
      const response = await fetch(`${this.baseURL}/benchmarks`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching benchmarks:', error);
      // Return default benchmarks if API is not available
      return [
        {
          name: 'ImageNet',
          task: 'image-classification',
          description: 'Large-scale visual recognition benchmark',
          metrics: ['accuracy', 'top-5-accuracy', 'f1-score']
        },
        {
          name: 'GLUE',
          task: 'natural-language-understanding',
          description: 'General Language Understanding Evaluation benchmark',
          metrics: ['accuracy', 'f1-score', 'matthews-correlation']
        },
        {
          name: 'SuperGLUE',
          task: 'natural-language-understanding',
          description: 'Stickier benchmark for language understanding',
          metrics: ['accuracy', 'f1-score', 'em']
        },
        {
          name: 'MMLU',
          task: 'multiple-choice-question-answering',
          description: 'Massive Multitask Language Understanding',
          metrics: ['accuracy', 'f1-score']
        },
        {
          name: 'HellaSwag',
          task: 'commonsense-reasoning',
          description: 'Commonsense reasoning benchmark',
          metrics: ['accuracy']
        },
        {
          name: 'WMT14',
          task: 'machine-translation',
          description: 'Workshop on Machine Translation evaluation',
          metrics: ['bleu', 'chrf', 'ter']
        }
      ];
    }
  }

  // Compare evaluations
  async compareEvaluations(evaluationIds: string[]): Promise<{
    comparisonId: string;
    results: {
      evaluations: EvaluationResult[];
      metrics: string[];
      analysis: {
        differences: Record<string, any>;
        insights: string[];
        recommendations: string[];
      };
    };
  }> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations/compare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ evaluationIds }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error comparing evaluations:', error);
      throw error;
    }
  }

  // Generate evaluation report
  async generateReport(evaluationId: string, format: 'pdf' | 'html' | 'json' = 'pdf'): Promise<Blob> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations/${evaluationId}/report?format=${format}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  }

  // Get evaluation statistics
  async getEvaluationStatistics(): Promise<{
    totalEvaluations: number;
    averageScore: number;
    topModels: Array<{
      name: string;
      provider: string;
      score: number;
      evaluations: number;
    }>;
    recentTrends: Array<{
      date: string;
      count: number;
      averageScore: number;
    }>;
    benchmarkPerformance: Record<string, {
      average: number;
      best: number;
      worst: number;
      count: number;
    }>;
  }> {
    try {
      const response = await fetch(`${this.baseURL}/evaluations/statistics`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching evaluation statistics:', error);
      // Return mock statistics if API is not available
      return {
        totalEvaluations: 6,
        averageScore: 82.4,
        topModels: [
          { name: 'Custom-ResNet-50', provider: 'Custom', score: 91.2, evaluations: 1 },
          { name: 'Gemini-Pro-Enhanced', provider: 'Google', score: 86.3, evaluations: 1 },
          { name: 'GPT-4-Claude-Hybrid', provider: 'OpenAI', score: 82.4, evaluations: 1 }
        ],
        recentTrends: [
          { date: '2025-10-25', count: 1, averageScore: 91.2 },
          { date: '2025-10-26', count: 1, averageScore: 80.7 },
          { date: '2025-10-27', count: 1, averageScore: 74.8 },
          { date: '2025-10-28', count: 1, averageScore: 79.1 },
          { date: '2025-10-29', count: 1, averageScore: 82.4 }
        ],
        benchmarkPerformance: {
          'GLUE': { average: 85.0, best: 89.7, worst: 78.3, count: 6 },
          'SuperGLUE': { average: 79.2, best: 84.1, worst: 71.2, count: 5 },
          'MMLU': { average: 75.4, best: 82.5, worst: 68.9, count: 5 },
          'HellaSwag': { average: 82.5, best: 87.2, worst: 76.4, count: 5 }
        }
      };
    }
  }

  // WebSocket for real-time updates (optional)
  createEvaluationStream(evaluationId: string): EventSource {
    return new EventSource(`${this.baseURL}/evaluations/${evaluationId}/stream`);
  }
}

// Create singleton instance
export const evaluationAPI = new EvaluationAPIService();

// React hooks for evaluation data
export const useEvaluations = () => {
  const [evaluations, setEvaluations] = useState<EvaluationResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvaluations = async () => {
      try {
        setLoading(true);
        const data = await evaluationAPI.getEvaluations();
        setEvaluations(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch evaluations');
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluations();
  }, []);

  const refreshEvaluations = async () => {
    try {
      setLoading(true);
      const data = await evaluationAPI.getEvaluations();
      setEvaluations(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch evaluations');
    } finally {
      setLoading(false);
    }
  };

  return { evaluations, loading, error, refreshEvaluations };
};

export const useEvaluation = (evaluationId: string) => {
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!evaluationId) return;

    const fetchEvaluation = async () => {
      try {
        setLoading(true);
        const data = await evaluationAPI.getEvaluation(evaluationId);
        setEvaluation(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch evaluation');
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluation();
  }, [evaluationId]);

  return { evaluation, loading, error };
};

export const useEvaluationStatistics = () => {
  const [statistics, setStatistics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true);
        const data = await evaluationAPI.getEvaluationStatistics();
        setStatistics(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  return { statistics, loading, error };
};

// Helper functions for file downloads
export const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};

export default evaluationAPI;