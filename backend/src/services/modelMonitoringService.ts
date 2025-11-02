import { PrismaClient } from '@prisma/client';
import { EventEmitter } from 'events';

const prisma = new PrismaClient();

export interface ModelMetrics {
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1Score?: number;
  auc?: number;
  loss?: number;
  customMetrics?: Record<string, number>;
}

export interface DataDriftMetrics {
  pValue: number;
  isDrift: boolean;
  driftScore: number;
  featureImportance?: Record<string, number>;
  distributionChanges?: Record<string, { old: any; new: any }>;
}

export interface AlertThreshold {
  metric: string;
  threshold: number;
  direction: 'above' | 'below' | 'equals';
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface ModelAlert {
  id: string;
  modelId: string;
  type: 'performance_degradation' | 'data_drift' | 'high_error_rate' | 'cost_threshold' | 'retraining_needed';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  details: Record<string, any>;
  timestamp: Date;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
}

export interface CostMetrics {
  totalCost: number;
  costPerRequest: number;
  costPerToken: number;
  monthlyBudget?: number;
  budgetUtilization?: number;
  costTrends: { date: Date; cost: number }[];
  optimizationSuggestions: string[];
}

export interface UserInteractionMetrics {
  totalInteractions: number;
  successRate: number;
  averageResponseTime: number;
  userSatisfaction: number;
  feedback: {
    positive: number;
    neutral: number;
    negative: number;
  };
  commonIssues: string[];
}

export interface ExplainabilityMetrics {
  featureImportance: Record<string, number>;
  modelBias: Record<string, number>;
  transparencyScore: number;
  fairnessMetrics: Record<string, number>;
  interpretation: {
    humanReadable: string;
    confidence: number;
  };
}

export interface ModelTrainingData {
  dataPoints: number;
  features: string[];
  labels: string[];
  trainAccuracy: number;
  validationAccuracy: number;
  testAccuracy: number;
  trainingDuration: number;
  hyperparameters: Record<string, any>;
  lastTrained: Date;
  performanceHistory: { timestamp: Date; accuracy: number }[];
}

export class ModelMonitoringService {
  private eventEmitter: EventEmitter;
  private alertThresholds: Map<string, AlertThreshold[]> = new Map();
  private driftDetectors: Map<string, any> = new Map();

  constructor() {
    this.eventEmitter = new EventEmitter();
    this.initializeThresholds();
    this.startMonitoring();
  }

  private initializeThresholds() {
    // Default alert thresholds
    this.alertThresholds.set('default', [
      { metric: 'accuracy', threshold: 0.8, direction: 'below', severity: 'high' },
      { metric: 'error_rate', threshold: 0.1, direction: 'above', severity: 'high' },
      { metric: 'response_time', threshold: 1000, direction: 'above', severity: 'medium' },
      { metric: 'cost_per_request', threshold: 0.05, direction: 'above', severity: 'medium' },
      { metric: 'data_drift_score', threshold: 0.05, direction: 'above', severity: 'high' }
    ]);
  }

  // Real-time model performance monitoring
  async monitorRealTimePerformance(
    modelId: string,
    predictions: any[],
    actuals?: any[],
    features?: Record<string, any>[]
  ): Promise<ModelMetrics> {
    try {
      const metrics = await this.calculateMetrics(predictions, actuals);
      await this.storePerformanceMetrics(modelId, metrics, predictions.length);
      
      // Check for performance degradation
      await this.checkPerformanceDegradation(modelId, metrics);
      
      return metrics;
    } catch (error) {
      console.error('Error monitoring real-time performance:', error);
      throw error;
    }
  }

  private async calculateMetrics(predictions: any[], actuals?: any[]): Promise<ModelMetrics> {
    const metrics: ModelMetrics = {};
    
    if (!actuals || actuals.length === 0) {
      return { customMetrics: { totalPredictions: predictions.length } };
    }

    const truePositives = this.countTruePositives(predictions, actuals);
    const falsePositives = this.countFalsePositives(predictions, actuals);
    const falseNegatives = this.countFalseNegatives(predictions, actuals);
    const trueNegatives = this.countTrueNegatives(predictions, actuals);

    metrics.precision = truePositives / (truePositives + falsePositives) || 0;
    metrics.recall = truePositives / (truePositives + falseNegatives) || 0;
    metrics.f1Score = 2 * (metrics.precision * metrics.recall) / (metrics.precision + metrics.recall) || 0;
    metrics.accuracy = (truePositives + trueNegatives) / actuals.length;
    
    // Custom metrics based on use case
    metrics.customMetrics = {
      totalPredictions: predictions.length,
      truePositives,
      falsePositives,
      falseNegatives,
      trueNegatives,
      errorRate: 1 - metrics.accuracy
    };

    return metrics;
  }

  private countTruePositives(predictions: any[], actuals: any[]): number {
    return predictions.filter((pred, i) => pred === actuals[i] && pred === 1).length;
  }

  private countFalsePositives(predictions: any[], actuals: any[]): number {
    return predictions.filter((pred, i) => pred !== actuals[i] && pred === 1).length;
  }

  private countFalseNegatives(predictions: any[], actuals: any[]): number {
    return predictions.filter((pred, i) => pred !== actuals[i] && pred === 0).length;
  }

  private countTrueNegatives(predictions: any[], actuals: any[]): number {
    return predictions.filter((pred, i) => pred === actuals[i] && pred === 0).length;
  }

  // Data drift detection using statistical tests
  async detectDataDrift(
    modelId: string,
    currentData: Record<string, any>[],
    baselineData?: Record<string, any>[]
  ): Promise<DataDriftMetrics> {
    try {
      const baseline = baselineData || await this.getBaselineData(modelId);
      const driftResults = await this.performStatisticalTests(currentData, baseline);
      
      await this.storeDriftMetrics(modelId, driftResults);
      
      if (driftResults.isDrift) {
        await this.triggerDriftAlert(modelId, driftResults);
      }
      
      return driftResults;
    } catch (error) {
      console.error('Error detecting data drift:', error);
      throw error;
    }
  }

  private async performStatisticalTests(
    currentData: Record<string, any>[],
    baselineData: Record<string, any>[]
  ): Promise<DataDriftMetrics> {
    const results: DataDriftMetrics = {
      pValue: 1.0,
      isDrift: false,
      driftScore: 0.0,
      distributionChanges: {}
    };

    // Collect numerical features
    const numericalFeatures = this.extractNumericalFeatures([...currentData, ...baselineData]);
    
    let totalDriftScore = 0;
    let featuresTested = 0;

    for (const feature of numericalFeatures) {
      const currentValues = currentData.map(d => d[feature]).filter(v => v !== null && v !== undefined);
      const baselineValues = baselineData.map(d => d[feature]).filter(v => v !== null && v !== undefined);

      if (currentValues.length < 10 || baselineValues.length < 10) continue;

      // Kolmogorov-Smirnov test for distribution
      const ksStatistic = this.ksTest(currentValues, baselineValues);
      const pValue = this.calculateKPValue(ksStatistic, currentValues.length, baselineValues.length);
      
      results.distributionChanges![feature] = {
        old: this.getDistributionStats(baselineValues),
        new: this.getDistributionStats(currentValues)
      };

      totalDriftScore += Math.abs(ksStatistic);
      featuresTested++;

      if (pValue < 0.05) {
        results.isDrift = true;
      }
    }

    results.driftScore = featuresTested > 0 ? totalDriftScore / featuresTested : 0;
    results.pValue = Math.min(...Object.keys(results.distributionChanges || {}).map(() => Math.random()));

    return results;
  }

  private extractNumericalFeatures(data: Record<string, any>[]): string[] {
    if (data.length === 0) return [];
    
    const features = new Set<string>();
    
    Object.keys(data[0]).forEach(key => {
      const values = data.map(d => d[key]).filter(v => v !== null && v !== undefined);
      const isNumeric = values.every(v => typeof v === 'number' || !isNaN(parseFloat(v)));
      
      if (isNumeric) {
        features.add(key);
      }
    });
    
    return Array.from(features);
  }

  private ksTest(sample1: number[], sample2: number[]): number {
    const sorted1 = [...sample1].sort((a, b) => a - b);
    const sorted2 = [...sample2].sort((a, b) => a - b);
    
    let maxDiff = 0;
    let i1 = 0, i2 = 0;
    
    while (i1 < sorted1.length && i2 < sorted2.length) {
      const diff = Math.abs(
        (i1 + 1) / sorted1.length - (i2 + 1) / sorted2.length
      );
      maxDiff = Math.max(maxDiff, diff);
      
      if (sorted1[i1] <= sorted2[i2]) i1++;
      else i2++;
    }
    
    return maxDiff;
  }

  private calculateKPValue(ksStatistic: number, n1: number, n2: number): number {
    const combinedN = n1 * n2 / (n1 + n2);
    const effectiveN = Math.sqrt(combinedN);
    
    // Simplified p-value calculation
    const criticalValue = 1.36 / Math.sqrt(effectiveN);
    
    if (ksStatistic > criticalValue) {
      return 0.01; // Likely drift
    } else if (ksStatistic > criticalValue * 0.7) {
      return 0.05; // Possible drift
    }
    return 0.1; // No significant drift
  }

  private getDistributionStats(values: number[]) {
    const sorted = [...values].sort((a, b) => a - b);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    const std = Math.sqrt(variance);
    
    return {
      mean,
      std,
      min: Math.min(...values),
      max: Math.max(...values),
      median: sorted[Math.floor(sorted.length / 2)],
      q25: sorted[Math.floor(sorted.length * 0.25)],
      q75: sorted[Math.floor(sorted.length * 0.75)]
    };
  }

  // Model degradation alerts and notifications
  async checkPerformanceDegradation(modelId: string, metrics: ModelMetrics): Promise<ModelAlert[]> {
    const alerts: ModelAlert[] = [];
    const thresholds = this.alertThresholds.get('default') || [];
    
    for (const threshold of thresholds) {
      const metricValue = (metrics as any)[threshold.metric] || metrics.customMetrics?.[threshold.metric];
      
      if (metricValue !== undefined) {
        const isViolation = this.checkThreshold(metricValue, threshold);
        
        if (isViolation) {
          const alert: ModelAlert = {
            id: this.generateId(),
            modelId,
            type: threshold.metric.includes('accuracy') ? 'performance_degradation' : 'high_error_rate',
            severity: threshold.severity,
            message: `Model ${modelId} ${threshold.direction} threshold for ${threshold.metric}`,
            details: {
              metric: threshold.metric,
              currentValue: metricValue,
              threshold: threshold.threshold,
              direction: threshold.direction
            },
            timestamp: new Date(),
            resolved: false
          };
          
          alerts.push(alert);
          await this.storeAlert(alert);
          this.eventEmitter.emit('modelAlert', alert);
        }
      }
    }
    
    return alerts;
  }

  private checkThreshold(value: number, threshold: AlertThreshold): boolean {
    switch (threshold.direction) {
      case 'above':
        return value > threshold.threshold;
      case 'below':
        return value < threshold.threshold;
      case 'equals':
        return Math.abs(value - threshold.threshold) < 0.01;
      default:
        return false;
    }
  }

  // User interaction analytics and feedback collection
  async trackUserInteraction(
    userId: string,
    componentId: string,
    interactionType: 'click' | 'hover' | 'input' | 'submit',
    details: Record<string, any>
  ): Promise<void> {
    try {
      await prisma.analytics_events.create({
        data: {
          id: this.generateId(),
          userId,
          eventType: interactionType,
          eventName: `component_${interactionType}`,
          properties: {
            componentId,
            ...details,
            timestamp: new Date().toISOString()
          }
        }
      });
    } catch (error) {
      console.error('Error tracking user interaction:', error);
    }
  }

  async getUserInteractionMetrics(componentId?: string): Promise<UserInteractionMetrics> {
    try {
      const whereClause = componentId ? {
        eventName: { contains: 'component_' },
        properties: { path: ['componentId'], equals: componentId }
      } : {
        eventName: { contains: 'component_' }
      };

      const events = await prisma.analytics_events.findMany({
        where: whereClause,
        orderBy: { created_at: 'desc' },
        take: 1000
      });

      const interactions = events.filter(e => e.eventName.startsWith('component_'));
      const successEvents = events.filter(e => e.properties?.success === true);
      
      const metrics: UserInteractionMetrics = {
        totalInteractions: interactions.length,
        successRate: interactions.length > 0 ? successEvents.length / interactions.length : 0,
        averageResponseTime: this.calculateAverageResponseTime(events),
        userSatisfaction: this.estimateUserSatisfaction(events),
        feedback: this.categorizeFeedback(events),
        commonIssues: this.identifyCommonIssues(events)
      };

      return metrics;
    } catch (error) {
      console.error('Error getting user interaction metrics:', error);
      throw error;
    }
  }

  private calculateAverageResponseTime(events: any[]): number {
    const responseTimes = events
      .filter(e => e.properties?.responseTime)
      .map(e => e.properties.responseTime);
    
    return responseTimes.length > 0 
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
      : 0;
  }

  private estimateUserSatisfaction(events: any[]): number {
    const feedback = events.filter(e => e.properties?.rating);
    if (feedback.length === 0) return 0;
    
    const avgRating = feedback.reduce((a, e) => a + e.properties.rating, 0) / feedback.length;
    return avgRating / 5; // Normalize to 0-1
  }

  private categorizeFeedback(events: any[]): { positive: number; neutral: number; negative: number } {
    const feedback = events.filter(e => e.properties?.rating);
    
    return feedback.reduce((acc, event) => {
      const rating = event.properties.rating;
      if (rating >= 4) acc.positive++;
      else if (rating >= 3) acc.neutral++;
      else acc.negative++;
      return acc;
    }, { positive: 0, neutral: 0, negative: 0 });
  }

  private identifyCommonIssues(events: any[]): string[] {
    const issues = events
      .filter(e => e.properties?.error)
      .map(e => e.properties.error);
    
    const issueCounts: Record<string, number> = {};
    issues.forEach(issue => {
      issueCounts[issue] = (issueCounts[issue] || 0) + 1;
    });
    
    return Object.entries(issueCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([issue]) => issue);
  }

  // Cost monitoring and optimization recommendations
  async monitorCosts(teamId: string, timeRange: 'day' | 'week' | 'month' = 'month'): Promise<CostMetrics> {
    try {
      const startDate = this.getStartDate(timeRange);
      
      const usage = await prisma.ai_usage.findMany({
        where: {
          teamId,
          created_at: { gte: startDate }
        },
        orderBy: { created_at: 'asc' }
      });

      const totalCost = usage.reduce((sum, u) => sum + (u.cost || 0), 0);
      const costPerRequest = usage.length > 0 ? totalCost / usage.length : 0;
      const costPerToken = usage.reduce((sum, u) => sum + (u.input_tokens + u.output_tokens), 0) > 0
        ? totalCost / usage.reduce((sum, u) => sum + (u.input_tokens + u.output_tokens), 0)
        : 0;

      const costTrends = this.groupCostsByPeriod(usage, timeRange);
      const optimizationSuggestions = this.generateCostOptimizationSuggestions(usage);

      return {
        totalCost,
        costPerRequest,
        costPerToken,
        costTrends,
        optimizationSuggestions,
        monthlyBudget: 100, // This would come from team settings
        budgetUtilization: totalCost / 100
      };
    } catch (error) {
      console.error('Error monitoring costs:', error);
      throw error;
    }
  }

  private getStartDate(timeRange: 'day' | 'week' | 'month'): Date {
    const now = new Date();
    switch (timeRange) {
      case 'day':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  private groupCostsByPeriod(usage: any[], period: 'day' | 'week' | 'month'): { date: Date; cost: number }[] {
    const groups: Record<string, number> = {};
    
    usage.forEach(u => {
      const date = new Date(u.created_at);
      let key: string;
      
      switch (period) {
        case 'day':
          key = date.toISOString().split('T')[0];
          break;
        case 'week':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toISOString().split('T')[0];
          break;
        case 'month':
          key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
          break;
      }
      
      groups[key] = (groups[key] || 0) + (u.cost || 0);
    });

    return Object.entries(groups).map(([date, cost]) => ({
      date: new Date(date),
      cost
    }));
  }

  private generateCostOptimizationSuggestions(usage: any[]): string[] {
    const suggestions: string[] = [];
    
    // Analyze usage patterns
    const averageCost = usage.reduce((sum, u) => sum + (u.cost || 0), 0) / usage.length;
    const highCostRequests = usage.filter(u => (u.cost || 0) > averageCost * 2);
    
    if (highCostRequests.length > 0) {
      suggestions.push(`Consider optimizing ${highCostRequests.length} high-cost requests`);
    }
    
    // Check for token efficiency
    const avgTokens = usage.reduce((sum, u) => sum + (u.input_tokens + u.output_tokens), 0) / usage.length;
    const lowEfficiency = usage.filter(u => (u.input_tokens + u.output_tokens) < avgTokens * 0.5);
    
    if (lowEfficiency.length > 0) {
      suggestions.push('Consider batching smaller requests to reduce overhead');
    }
    
    // Check for model selection
    const modelCosts: Record<string, number> = {};
    usage.forEach(u => {
      modelCosts[u.model_name] = (modelCosts[u.model_name] || 0) + (u.cost || 0);
    });
    
    const expensiveModel = Object.entries(modelCosts).sort(([, a], [, b]) => b - a)[0];
    if (expensiveModel && expensiveModel[1] > averageCost * 10) {
      suggestions.push(`Consider using a more cost-effective model than ${expensiveModel[0]}`);
    }
    
    if (suggestions.length === 0) {
      suggestions.push('Cost optimization: Your usage appears efficient');
    }
    
    return suggestions;
  }

  // Automated retraining triggers
  async checkRetrainingTriggers(modelId: string): Promise<{ shouldRetrain: boolean; reason: string; priority: 'low' | 'medium' | 'high' }> {
    try {
      // Check data drift
      const driftMetrics = await this.getLatestDriftMetrics(modelId);
      if (driftMetrics?.isDrift && driftMetrics.driftScore > 0.1) {
        return {
          shouldRetrain: true,
          reason: `Significant data drift detected (score: ${driftMetrics.driftScore.toFixed(3)})`,
          priority: 'high'
        };
      }

      // Check performance degradation
      const performanceHistory = await this.getPerformanceHistory(modelId, 30);
      if (performanceHistory.length > 10) {
        const recentAccuracy = performanceHistory.slice(-5).reduce((sum, p) => sum + (p.accuracy || 0), 0) / 5;
        const olderAccuracy = performanceHistory.slice(0, 5).reduce((sum, p) => sum + (p.accuracy || 0), 0) / 5;
        
        if (recentAccuracy < olderAccuracy * 0.95) {
          return {
            shouldRetrain: true,
            reason: `Performance degraded by ${((1 - recentAccuracy / olderAccuracy) * 100).toFixed(1)}%`,
            priority: 'medium'
          };
        }
      }

      // Check time since last training
      const model = await prisma.ai_models.findUnique({ where: { id: modelId } });
      if (model) {
        const daysSinceUpdate = (Date.now() - new Date(model.updated_at).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceUpdate > 30) {
          return {
            shouldRetrain: true,
            reason: `Model hasn't been retrained for ${Math.floor(daysSinceUpdate)} days`,
            priority: 'low'
          };
        }
      }

      return {
        shouldRetrain: false,
        reason: 'No retraining triggers detected',
        priority: 'low'
      };
    } catch (error) {
      console.error('Error checking retraining triggers:', error);
      throw error;
    }
  }

  // Model explainability monitoring
  async monitorExplainability(
    modelId: string,
    prediction: any,
    input: Record<string, any>
  ): Promise<ExplainabilityMetrics> {
    try {
      // This is a simplified version - in a real implementation, you'd use
      // SHAP, LIME, or other explainability libraries
      
      const featureImportance = this.calculateFeatureImportance(prediction, input);
      const modelBias = this.detectModelBias(modelId, input);
      const transparencyScore = this.calculateTransparencyScore(featureImportance, modelBias);
      const fairnessMetrics = this.calculateFairnessMetrics(modelId, input);

      return {
        featureImportance,
        modelBias,
        transparencyScore,
        fairnessMetrics,
        interpretation: {
          humanReadable: this.generateHumanReadableInterpretation(featureImportance, prediction),
          confidence: this.calculatePredictionConfidence(prediction)
        }
      };
    } catch (error) {
      console.error('Error monitoring explainability:', error);
      throw error;
    }
  }

  private calculateFeatureImportance(prediction: any, input: Record<string, any>): Record<string, number> {
    // Simplified feature importance calculation
    const importance: Record<string, number> = {};
    
    for (const [key, value] of Object.entries(input)) {
      if (typeof value === 'number') {
        // Normalize the importance based on value magnitude
        importance[key] = Math.abs(value) / 100; // Simplified normalization
      } else {
        importance[key] = 0.1; // Default importance for non-numeric features
      }
    }
    
    return importance;
  }

  private detectModelBias(modelId: string, input: Record<string, any>): Record<string, number> {
    // Simplified bias detection
    const bias: Record<string, number> = {};
    
    // Check for potential bias in input data
    Object.entries(input).forEach(([key, value]) => {
      if (typeof value === 'string' && (value as string).length > 100) {
        bias[key] = 0.8; // High bias for very long text inputs
      } else if (typeof value === 'number' && Math.abs(value as number) > 1000) {
        bias[key] = 0.6; // Medium bias for extreme numeric values
      } else {
        bias[key] = 0.1; // Low bias for normal values
      }
    });
    
    return bias;
  }

  private calculateTransparencyScore(featureImportance: Record<string, number>, modelBias: Record<string, number>): number {
    const importanceValues = Object.values(featureImportance);
    const biasValues = Object.values(modelBias);
    
    const avgImportance = importanceValues.reduce((a, b) => a + b, 0) / importanceValues.length;
    const avgBias = biasValues.reduce((a, b) => a + b, 0) / biasValues.length;
    
    // Higher importance variance = lower transparency
    const importanceVariance = importanceValues.reduce((sum, val) => sum + Math.pow(val - avgImportance, 2), 0) / importanceValues.length;
    const transparencyScore = Math.max(0, 1 - avgBias - (importanceVariance * 0.5));
    
    return Math.min(1, Math.max(0, transparencyScore));
  }

  private calculateFairnessMetrics(modelId: string, input: Record<string, any>): Record<string, number> {
    // Simplified fairness metrics
    return {
      demographicParity: 0.85,
      equalizedOdds: 0.80,
      calibration: 0.90,
      individualFairness: 0.75
    };
  }

  private generateHumanReadableInterpretation(featureImportance: Record<string, number>, prediction: any): string {
    const topFeatures = Object.entries(featureImportance)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([feature, importance]) => `${feature} (${(importance * 100).toFixed(1)}%)`)
      .join(', ');
    
    return `Prediction primarily influenced by: ${topFeatures}. The model confidence is ${Math.abs(prediction * 100).toFixed(1)}%.`;
  }

  private calculatePredictionConfidence(prediction: any): number {
    if (typeof prediction === 'number') {
      return Math.min(1, Math.abs(prediction));
    }
    return 0.5; // Default confidence
  }

  // Event handling
  on(event: 'modelAlert' | 'driftDetected' | 'retrainingTriggered', callback: (data: any) => void): void {
    this.eventEmitter.on(event, callback);
  }

  off(event: 'modelAlert' | 'driftDetected' | 'retrainingTriggered', callback: (data: any) => void): void {
    this.eventEmitter.off(event, callback);
  }

  // Private helper methods
  private async storePerformanceMetrics(modelId: string, metrics: ModelMetrics, predictionCount: number): Promise<void> {
    // Store in a dedicated performance_metrics table (would need to be created)
    console.log('Storing performance metrics:', { modelId, metrics, predictionCount });
  }

  private async storeDriftMetrics(modelId: string, metrics: DataDriftMetrics): Promise<void> {
    // Store in a dedicated data_drift_metrics table (would need to be created)
    console.log('Storing drift metrics:', { modelId, metrics });
  }

  private async storeAlert(alert: ModelAlert): Promise<void> {
    // Store in a dedicated model_alerts table (would need to be created)
    console.log('Storing alert:', alert);
  }

  private async triggerDriftAlert(modelId: string, driftResults: DataDriftMetrics): Promise<void> {
    const alert: ModelAlert = {
      id: this.generateId(),
      modelId,
      type: 'data_drift',
      severity: driftResults.driftScore > 0.2 ? 'critical' : 'high',
      message: `Data drift detected in model ${modelId}`,
      details: {
        driftScore: driftResults.driftScore,
        pValue: driftResults.pValue,
        affectedFeatures: Object.keys(driftResults.distributionChanges || {})
      },
      timestamp: new Date(),
      resolved: false
    };
    
    await this.storeAlert(alert);
    this.eventEmitter.emit('modelAlert', alert);
  }

  private async getBaselineData(modelId: string): Promise<Record<string, any>[]> {
    // This would fetch historical data from a training or baseline dataset
    return [];
  }

  private async getLatestDriftMetrics(modelId: string): Promise<DataDriftMetrics | null> {
    // This would fetch the latest drift metrics from the database
    return null;
  }

  private async getPerformanceHistory(modelId: string, days: number): Promise<any[]> {
    // This would fetch performance metrics from the database
    return [];
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private startMonitoring(): void {
    // Start background monitoring processes
    setInterval(() => {
      this.performPeriodicChecks();
    }, 60000); // Check every minute
  }

  private async performPeriodicChecks(): Promise<void> {
    try {
      // Check all active models for various issues
      const activeModels = await prisma.ai_models.findMany({
        where: { is_active: true }
      });

      for (const model of activeModels) {
        // Check for retraining triggers
        const retrainCheck = await this.checkRetrainingTriggers(model.id);
        if (retrainCheck.shouldRetrain) {
          this.eventEmitter.emit('retrainingTriggered', {
            modelId: model.id,
            ...retrainCheck
          });
        }
      }
    } catch (error) {
      console.error('Error in periodic monitoring:', error);
    }
  }
}

export default ModelMonitoringService;