import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ModelPerformanceMetrics,
  DataDriftMetrics,
  ModelAlert,
  CostMetrics,
  UserInteractionMetrics,
  RetrainingTrigger
} from '@/types';

interface MonitoringOptions {
  teamId?: string;
  modelId?: string;
  realTime?: boolean;
  refreshInterval?: number;
  enableDriftDetection?: boolean;
  enableCostTracking?: boolean;
  enableUserAnalytics?: boolean;
}

interface MonitoringData {
  performanceMetrics: ModelPerformanceMetrics[];
  driftMetrics: DataDriftMetrics[];
  alerts: ModelAlert[];
  costMetrics: CostMetrics | null;
  interactionMetrics: UserInteractionMetrics | null;
  retrainingTriggers: RetrainingTrigger[];
  isLoading: boolean;
  error: string | null;
  lastUpdate: Date | null;
}

interface MonitoringActions {
  refreshData: () => Promise<void>;
  acknowledgeAlert: (alertId: string) => Promise<void>;
  triggerRetraining: (modelId: string, priority?: 'low' | 'medium' | 'high') => Promise<void>;
  updateThresholds: (modelId: string, thresholds: Record<string, any>) => Promise<void>;
  exportData: (format: 'csv' | 'json' | 'pdf') => Promise<string>;
}

export const useModelMonitoring = (options: MonitoringOptions = {}): MonitoringData & MonitoringActions => {
  const {
    teamId = 'default-team',
    modelId,
    realTime = true,
    refreshInterval = 30000, // 30 seconds
    enableDriftDetection = true,
    enableCostTracking = true,
    enableUserAnalytics = true
  } = options;

  // State
  const [performanceMetrics, setPerformanceMetrics] = useState<ModelPerformanceMetrics[]>([]);
  const [driftMetrics, setDriftMetrics] = useState<DataDriftMetrics[]>([]);
  const [alerts, setAlerts] = useState<ModelAlert[]>([]);
  const [costMetrics, setCostMetrics] = useState<CostMetrics | null>(null);
  const [interactionMetrics, setInteractionMetrics] = useState<UserInteractionMetrics | null>(null);
  const [retrainingTriggers, setRetrainingTriggers] = useState<RetrainingTrigger[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Refs for interval management
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // API Base URL - in real implementation, this would come from environment
  const API_BASE = '/api/monitoring';

  // Fetch performance metrics
  const fetchPerformanceMetrics = useCallback(async (signal?: AbortSignal) => {
    try {
      const params = new URLSearchParams({
        teamId,
        ...(modelId && { modelId }),
        timeRange: '24h'
      });

      const response = await fetch(`${API_BASE}/performance?${params}`, {
        signal
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch performance metrics: ${response.statusText}`);
      }

      const data = await response.json();
      return data.metrics || [];
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return; // Request was aborted
      }
      throw error;
    }
  }, [teamId, modelId]);

  // Fetch drift metrics
  const fetchDriftMetrics = useCallback(async (signal?: AbortSignal) => {
    if (!enableDriftDetection) return [];
    
    try {
      const params = new URLSearchParams({
        teamId,
        ...(modelId && { modelId })
      });

      const response = await fetch(`${API_BASE}/drift?${params}`, {
        signal
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch drift metrics: ${response.statusText}`);
      }

      const data = await response.json();
      return data.metrics || [];
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return [];
      }
      throw error;
    }
  }, [teamId, modelId, enableDriftDetection]);

  // Fetch alerts
  const fetchAlerts = useCallback(async (signal?: AbortSignal) => {
    try {
      const params = new URLSearchParams({
        teamId,
        ...(modelId && { modelId }),
        resolved: 'false'
      });

      const response = await fetch(`${API_BASE}/alerts?${params}`, {
        signal
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch alerts: ${response.statusText}`);
      }

      const data = await response.json();
      return data.alerts || [];
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return [];
      }
      throw error;
    }
  }, [teamId, modelId]);

  // Fetch cost metrics
  const fetchCostMetrics = useCallback(async (signal?: AbortSignal) => {
    if (!enableCostTracking) return null;
    
    try {
      const params = new URLSearchParams({
        teamId,
        timeRange: 'month'
      });

      const response = await fetch(`${API_BASE}/costs?${params}`, {
        signal
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch cost metrics: ${response.statusText}`);
      }

      const data = await response.json();
      return data.metrics || null;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return null;
      }
      throw error;
    }
  }, [teamId, enableCostTracking]);

  // Fetch interaction metrics
  const fetchInteractionMetrics = useCallback(async (signal?: AbortSignal) => {
    if (!enableUserAnalytics) return null;
    
    try {
      const params = new URLSearchParams({
        teamId,
        ...(modelId && { modelId }),
        timeRange: '7d'
      });

      const response = await fetch(`${API_BASE}/interactions?${params}`, {
        signal
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch interaction metrics: ${response.statusText}`);
      }

      const data = await response.json();
      return data.metrics || null;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return null;
      }
      throw error;
    }
  }, [teamId, modelId, enableUserAnalytics]);

  // Fetch retraining triggers
  const fetchRetrainingTriggers = useCallback(async (signal?: AbortSignal) => {
    try {
      const params = new URLSearchParams({
        teamId,
        ...(modelId && { modelId }),
        processed: 'false'
      });

      const response = await fetch(`${API_BASE}/retraining?${params}`, {
        signal
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch retraining triggers: ${response.statusText}`);
      }

      const data = await response.json();
      return data.triggers || [];
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return [];
      }
      throw error;
    }
  }, [teamId, modelId]);

  // Refresh all data
  const refreshData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // Create new abort controller for this request
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    try {
      const [
        performanceData,
        driftData,
        alertsData,
        costData,
        interactionData,
        retrainingData
      ] = await Promise.all([
        fetchPerformanceMetrics(abortControllerRef.current.signal),
        fetchDriftMetrics(abortControllerRef.current.signal),
        fetchAlerts(abortControllerRef.current.signal),
        fetchCostMetrics(abortControllerRef.current.signal),
        fetchInteractionMetrics(abortControllerRef.current.signal),
        fetchRetrainingTriggers(abortControllerRef.current.signal)
      ]);

      setPerformanceMetrics(performanceData);
      setDriftMetrics(driftData);
      setAlerts(alertsData);
      setCostMetrics(costData);
      setInteractionMetrics(interactionData);
      setRetrainingTriggers(retrainingData);
      setLastUpdate(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [
    fetchPerformanceMetrics,
    fetchDriftMetrics,
    fetchAlerts,
    fetchCostMetrics,
    fetchInteractionMetrics,
    fetchRetrainingTriggers
  ]);

  // Acknowledge alert
  const acknowledgeAlert = useCallback(async (alertId: string) => {
    try {
      const response = await fetch(`${API_BASE}/alerts/${alertId}/acknowledge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to acknowledge alert: ${response.statusText}`);
      }

      // Update local state
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, resolved: true, resolvedAt: new Date() }
          : alert
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to acknowledge alert');
    }
  }, []);

  // Trigger retraining
  const triggerRetraining = useCallback(async (modelId: string, priority: 'low' | 'medium' | 'high' = 'medium') => {
    try {
      const response = await fetch(`${API_BASE}/retraining`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          modelId,
          priority,
          reason: 'Manual trigger from monitoring dashboard'
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to trigger retraining: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Add to local triggers
      setRetrainingTriggers(prev => [...prev, data.trigger]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to trigger retraining');
    }
  }, []);

  // Update thresholds
  const updateThresholds = useCallback(async (modelId: string, thresholds: Record<string, any>) => {
    try {
      const response = await fetch(`${API_BASE}/thresholds`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          modelId,
          thresholds
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to update thresholds: ${response.statusText}`);
      }

      // Refresh data to get updated thresholds
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update thresholds');
    }
  }, [refreshData]);

  // Export data
  const exportData = useCallback(async (format: 'csv' | 'json' | 'pdf'): Promise<string> => {
    try {
      const params = new URLSearchParams({
        teamId,
        ...(modelId && { modelId }),
        format
      });

      const response = await fetch(`${API_BASE}/export?${params}`);

      if (!response.ok) {
        throw new Error(`Failed to export data: ${response.statusText}`);
      }

      if (format === 'json') {
        const data = await response.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        return url;
      } else {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        return url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export data');
      throw err;
    }
  }, [teamId, modelId]);

  // Set up real-time updates
  useEffect(() => {
    if (realTime) {
      // Initial fetch
      refreshData();

      // Set up interval for periodic updates
      intervalRef.current = setInterval(refreshData, refreshInterval);

      // Cleanup function
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        abortControllerRef.current?.abort();
      };
    }
  }, [realTime, refreshInterval, refreshData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      abortControllerRef.current?.abort();
    };
  }, []);

  return {
    // Data
    performanceMetrics,
    driftMetrics,
    alerts,
    costMetrics,
    interactionMetrics,
    retrainingTriggers,
    isLoading,
    error,
    lastUpdate,
    
    // Actions
    refreshData,
    acknowledgeAlert,
    triggerRetraining,
    updateThresholds,
    exportData
  };
};

// Mock data generator for development
export const generateMockMonitoringData = () => {
  const generateMockAlert = (): ModelAlert => ({
    id: Math.random().toString(36).substr(2, 9),
    modelId: `model-${Math.floor(Math.random() * 5) + 1}`,
    alertType: ['performance_degradation', 'data_drift', 'high_error_rate', 'cost_threshold'][Math.floor(Math.random() * 4)] as any,
    severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)] as any,
    message: 'Mock alert message',
    details: {},
    resolved: Math.random() > 0.7,
    createdAt: new Date(Date.now() - Math.random() * 86400000 * 7)
  });

  const generateMockPerformanceMetric = (): ModelPerformanceMetrics => ({
    id: Math.random().toString(36).substr(2, 9),
    modelId: `model-${Math.floor(Math.random() * 5) + 1}`,
    accuracy: 0.8 + Math.random() * 0.2,
    precision: 0.75 + Math.random() * 0.25,
    recall: 0.7 + Math.random() * 0.3,
    f1Score: 0.72 + Math.random() * 0.28,
    predictionCount: Math.floor(100 + Math.random() * 900),
    measurementWindow: 60,
    recordedAt: new Date()
  });

  return {
    alerts: Array.from({ length: 5 }, generateMockAlert),
    performanceMetrics: Array.from({ length: 3 }, generateMockPerformanceMetric),
    costMetrics: {
      totalCost: 245.67,
      costPerRequest: 0.034,
      costPerToken: 0.0002,
      monthlyBudget: 500,
      budgetUtilization: 49.1,
      costTrends: [],
      optimizationSuggestions: []
    }
  };
};