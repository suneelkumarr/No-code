import { 
  Experiment, 
  ExperimentFormData, 
  Variant, 
  VariantFormData,
  ExperimentMetric,
  ExperimentAlert,
  ExperimentInsight,
  RealTimeMetrics,
  StatisticalResult,
  ExperimentSession,
  ExperimentEvent
} from '../types/abTesting';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export class ABTestStore {
  private static instance: ABTestStore;
  private apiBaseUrl: string;

  private constructor() {
    this.apiBaseUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
  }

  public static getInstance(): ABTestStore {
    if (!ABTestStore.instance) {
      ABTestStore.instance = new ABTestStore();
    }
    return ABTestStore.instance;
  }

  // HTTP helper methods
  private async apiRequest<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${this.apiBaseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data: data.data || data };
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      return { success: false, error: error.message };
    }
  }

  // Experiment CRUD operations
  async getExperiments(projectId?: string): Promise<ApiResponse<Experiment[]>> {
    const queryParams = projectId ? `?projectId=${projectId}` : '';
    return this.apiRequest<Experiment[]>(`/experiments${queryParams}`);
  }

  async getExperiment(experimentId: string): Promise<ApiResponse<Experiment>> {
    return this.apiRequest<Experiment>(`/experiments/${experimentId}`);
  }

  async createExperiment(
    experimentData: ExperimentFormData, 
    teamId: string, 
    projectId: string
  ): Promise<ApiResponse<Experiment>> {
    return this.apiRequest<Experiment>('/experiments', {
      method: 'POST',
      body: JSON.stringify({
        ...experimentData,
        teamId,
        projectId,
      }),
    });
  }

  async updateExperiment(
    experimentId: string, 
    updates: Partial<Experiment>
  ): Promise<ApiResponse<Experiment>> {
    return this.apiRequest<Experiment>(`/experiments/${experimentId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteExperiment(experimentId: string): Promise<ApiResponse<void>> {
    return this.apiRequest<void>(`/experiments/${experimentId}`, {
      method: 'DELETE',
    });
  }

  // Variant operations
  async createVariant(variantData: VariantFormData, experimentId: string): Promise<ApiResponse<Variant>> {
    return this.apiRequest<Variant>(`/experiments/${experimentId}/variants`, {
      method: 'POST',
      body: JSON.stringify(variantData),
    });
  }

  async getVariants(experimentId: string): Promise<ApiResponse<Variant[]>> {
    return this.apiRequest<Variant[]>(`/experiments/${experimentId}/variants`);
  }

  async updateVariant(
    variantId: string, 
    updates: Partial<Variant>
  ): Promise<ApiResponse<Variant>> {
    return this.apiRequest<Variant>(`/variants/${variantId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // User assignment and routing
  async assignUserToVariant(
    experimentId: string,
    userId: string,
    sessionId: string,
    deviceId?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<ApiResponse<ExperimentSession>> {
    return this.apiRequest<ExperimentSession>(`/experiments/${experimentId}/assign`, {
      method: 'POST',
      body: JSON.stringify({
        userId,
        sessionId,
        deviceId,
        ipAddress,
        userAgent,
      }),
    });
  }

  // Metric collection
  async recordMetric(metricData: Omit<ExperimentMetric, 'recordedAt'>): Promise<ApiResponse<ExperimentMetric>> {
    return this.apiRequest<ExperimentMetric>('/metrics', {
      method: 'POST',
      body: JSON.stringify(metricData),
    });
  }

  // Real-time monitoring
  async getRealTimeMetrics(experimentId: string): Promise<ApiResponse<RealTimeMetrics>> {
    return this.apiRequest<RealTimeMetrics>(`/experiments/${experimentId}/metrics/realtime`);
  }

  async getHistoricalMetrics(
    experimentId: string,
    metricName?: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    if (metricName) params.append('metricName', metricName);
    if (startDate) params.append('startDate', startDate.toISOString());
    if (endDate) params.append('endDate', endDate.toISOString());

    return this.apiRequest<any>(`/experiments/${experimentId}/metrics?${params}`);
  }

  // Statistical analysis
  async performStatisticalAnalysis(
    experimentId: string,
    controlVariantId: string,
    treatmentVariantId: string
  ): Promise<ApiResponse<StatisticalResult>> {
    return this.apiRequest<StatisticalResult>(`/experiments/${experimentId}/analysis`, {
      method: 'POST',
      body: JSON.stringify({
        controlVariantId,
        treatmentVariantId,
      }),
    });
  }

  async getStatisticalAnalysis(experimentId: string): Promise<ApiResponse<StatisticalResult[]>> {
    return this.apiRequest<StatisticalResult[]>(`/experiments/${experimentId}/analysis`);
  }

  // Insights and recommendations
  async generateInsights(experimentId: string): Promise<ApiResponse<ExperimentInsight[]>> {
    return this.apiRequest<ExperimentInsight[]>(`/experiments/${experimentId}/insights`, {
      method: 'POST',
    });
  }

  async getInsights(experimentId: string): Promise<ApiResponse<ExperimentInsight[]>> {
    return this.apiRequest<ExperimentInsight[]>(`/experiments/${experimentId}/insights`);
  }

  // Alerts
  async getAlerts(experimentId?: string): Promise<ApiResponse<ExperimentAlert[]>> {
    const endpoint = experimentId 
      ? `/alerts?experimentId=${experimentId}` 
      : '/alerts';
    return this.apiRequest<ExperimentAlert[]>(endpoint);
  }

  async resolveAlert(alertId: string): Promise<ApiResponse<void>> {
    return this.apiRequest<void>(`/alerts/${alertId}/resolve`, {
      method: 'POST',
    });
  }

  async createCustomAlert(
    experimentId: string,
    alertType: ExperimentAlert['alertType'],
    severity: ExperimentAlert['severity'],
    title: string,
    message: string,
    alertData?: Record<string, any>
  ): Promise<ApiResponse<ExperimentAlert>> {
    return this.apiRequest<ExperimentAlert>('/alerts', {
      method: 'POST',
      body: JSON.stringify({
        experimentId,
        alertType,
        severity,
        title,
        message,
        alertData,
      }),
    });
  }

  // Multi-armed bandit operations
  async updateBanditData(experimentId: string): Promise<ApiResponse<void>> {
    return this.apiRequest<void>(`/experiments/${experimentId}/bandit/update`, {
      method: 'POST',
    });
  }

  async getBanditState(experimentId: string): Promise<ApiResponse<any>> {
    return this.apiRequest<any>(`/experiments/${experimentId}/bandit/state`);
  }

  // Event tracking
  async recordEvent(eventData: {
    experimentId: string;
    variantId: string;
    sessionId: string;
    eventType: string;
    eventName: string;
    properties?: Record<string, any>;
  }): Promise<ApiResponse<ExperimentEvent>> {
    return this.apiRequest<ExperimentEvent>('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  // Bulk operations
  async bulkUpdateExperimentStatus(
    experimentIds: string[], 
    status: Experiment['status']
  ): Promise<ApiResponse<void>> {
    return this.apiRequest<void>('/experiments/bulk/status', {
      method: 'PUT',
      body: JSON.stringify({
        experimentIds,
        status,
      }),
    });
  }

  async bulkDeleteExperiments(experimentIds: string[]): Promise<ApiResponse<void>> {
    return this.apiRequest<void>('/experiments/bulk', {
      method: 'DELETE',
      body: JSON.stringify({ experimentIds }),
    });
  }

  // Export and reporting
  async exportExperimentData(
    experimentId: string,
    format: 'csv' | 'json' | 'xlsx'
  ): Promise<ApiResponse<Blob>> {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(
        `${this.apiBaseUrl}/experiments/${experimentId}/export?format=${format}`,
        {
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Export failed: HTTP ${response.status}`);
      }

      const blob = await response.blob();
      return { success: true, data: blob };
    } catch (error) {
      console.error('Export failed:', error);
      return { success: false, error: error.message };
    }
  }

  async generateExperimentReport(experimentId: string): Promise<ApiResponse<any>> {
    return this.apiRequest<any>(`/experiments/${experimentId}/report`, {
      method: 'POST',
    });
  }

  // Configuration management
  async getExperimentTemplates(): Promise<ApiResponse<any[]>> {
    return this.apiRequest<any[]>('/experiments/templates');
  }

  async saveExperimentAsTemplate(
    experimentId: string,
    templateName: string,
    description?: string
  ): Promise<ApiResponse<any>> {
    return this.apiRequest<any>(`/experiments/${experimentId}/template`, {
      method: 'POST',
      body: JSON.stringify({
        name: templateName,
        description,
      }),
    });
  }

  // Analytics and reporting
  async getExperimentAnalytics(
    teamId: string,
    dateRange?: { start: Date; end: Date }
  ): Promise<ApiResponse<any>> {
    const params = new URLSearchParams({ teamId });
    if (dateRange) {
      params.append('startDate', dateRange.start.toISOString());
      params.append('endDate', dateRange.end.toISOString());
    }

    return this.apiRequest<any>(`/analytics/experiments?${params}`);
  }

  // WebSocket support for real-time updates
  connectWebSocket(experimentId: string, onMessage: (data: any) => void): WebSocket | null {
    try {
      const token = localStorage.getItem('authToken');
      const wsUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:3001';
      const ws = new WebSocket(`${wsUrl}/experiments/${experimentId}/ws?token=${token}`);

      ws.onopen = () => {
        console.log('WebSocket connected for experiment:', experimentId);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage(data);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected for experiment:', experimentId);
      };

      return ws;
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      return null;
    }
  }

  // Utility methods
  validateExperimentData(data: ExperimentFormData): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    if (!data.name?.trim()) {
      errors.name = 'Experiment name is required';
    }

    if (!data.description?.trim()) {
      errors.description = 'Experiment description is required';
    }

    if (data.variants.length < 2) {
      errors.variants = 'At least 2 variants are required';
    }

    const totalTraffic = data.trafficDistribution.reduce((sum, allocation) => sum + allocation.percentage, 0);
    if (Math.abs(totalTraffic - 100) > 0.01) {
      errors.trafficDistribution = 'Traffic distribution must total 100%';
    }

    const controlVariants = data.variants.filter(v => v.isControl);
    if (controlVariants.length !== 1) {
      errors.controlVariant = 'Exactly one control variant is required';
    }

    if (data.significanceLevel <= 0 || data.significanceLevel >= 1) {
      errors.significanceLevel = 'Significance level must be between 0 and 1';
    }

    if (data.minimumSampleSize < 100) {
      errors.minimumSampleSize = 'Minimum sample size should be at least 100';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  formatMetricValue(value: number, metricType: ExperimentMetric['metricType']): string {
    switch (metricType) {
      case 'conversion':
        return `${(value * 100).toFixed(1)}%`;
      case 'revenue':
        return `$${value.toFixed(2)}`;
      case 'performance':
        return `${(value * 100).toFixed(0)}ms`;
      case 'engagement':
        return value.toFixed(1);
      default:
        return value.toString();
    }
  }

  calculateImprovement(baseline: number, value: number): number {
    if (baseline === 0) return 0;
    return ((value - baseline) / baseline) * 100;
  }

  getConfidenceLevel(pValue: number): number {
    return (1 - pValue) * 100;
  }

  // Cache management
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  setCache(key: string, data: any, ttlMinutes: number = 5): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMinutes * 60 * 1000,
    });
  }

  getCache(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  clearCache(pattern?: string): void {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }
}

// Export singleton instance
export const abTestStore = ABTestStore.getInstance();