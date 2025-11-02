/**
 * Frontend ETL Pipeline Service
 * Provides API integration for ETL pipeline operations
 */

import { 
  Pipeline, 
  PipelineConfig, 
  PipelineExecution, 
  TransformationFunction,
  PipelineTemplate,
  DataSource,
  DataTarget,
  PipelineMetrics,
  SystemMetrics
} from '@/components/ETL/types';

class ETLPipelineService {
  private baseUrl: string;
  private apiKey?: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || '/api';
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }
    
    return response.json();
  }

  // Pipeline Operations
  async createPipeline(config: {
    name: string;
    description?: string;
    teamId: string;
    pipelineConfig: PipelineConfig;
    createdBy: string;
  }): Promise<Pipeline> {
    return this.request<Pipeline>('/etl/pipelines', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async getPipeline(pipelineId: string): Promise<Pipeline> {
    return this.request<Pipeline>(`/etl/pipelines/${pipelineId}`);
  }

  async listPipelines(filters: {
    teamId?: string;
    status?: string;
    createdBy?: string;
    limit?: number;
    offset?: number;
    search?: string;
  } = {}): Promise<{ pipelines: Pipeline[]; total: number }> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<{ pipelines: Pipeline[]; total: number }>(`/etl/pipelines${query}`);
  }

  async updatePipeline(
    pipelineId: string, 
    updates: {
      name?: string;
      description?: string;
      pipelineConfig?: PipelineConfig;
      status?: string;
      isActive?: boolean;
      scheduleConfig?: any;
    },
    updatedBy: string
  ): Promise<Pipeline> {
    return this.request<Pipeline>(`/etl/pipelines/${pipelineId}`, {
      method: 'PUT',
      body: JSON.stringify({ ...updates, updatedBy }),
    });
  }

  async deletePipeline(pipelineId: string, deletedBy: string): Promise<boolean> {
    await this.request(`/etl/pipelines/${pipelineId}`, {
      method: 'DELETE',
      body: JSON.stringify({ deletedBy }),
    });
    return true;
  }

  // Pipeline Execution
  async executePipeline(pipelineId: string, options: {
    forceRestart?: boolean;
    maxRetries?: number;
    executeAsync?: boolean;
  } = {}): Promise<string> {
    const result = await this.request<{ executionId: string }>('/etl/execute', {
      method: 'POST',
      body: JSON.stringify({ pipelineId, ...options }),
    });
    return result.executionId;
  }

  async getExecution(executionId: string): Promise<PipelineExecution> {
    return this.request<PipelineExecution>(`/etl/executions/${executionId}`);
  }

  async getExecutionHistory(
    pipelineId: string, 
    filters: {
      status?: string;
      limit?: number;
      offset?: number;
      startDate?: Date;
      endDate?: Date;
    } = {}
  ): Promise<PipelineExecution[]> {
    const params = new URLSearchParams();
    params.append('pipelineId', pipelineId);
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
    
    return this.request<PipelineExecution[]>(`/etl/executions?${params.toString()}`);
  }

  async cancelExecution(executionId: string): Promise<boolean> {
    await this.request(`/etl/executions/${executionId}/cancel`, {
      method: 'POST',
    });
    return true;
  }

  // Transformation Functions
  async getTransformationFunctions(filters: {
    category?: string;
    functionType?: string;
    search?: string;
  } = {}): Promise<TransformationFunction[]> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<TransformationFunction[]>(`/etl/transformations${query}`);
  }

  async createTransformationFunction(config: {
    name: string;
    displayName: string;
    category: string;
    description: string;
    functionCode: string;
    inputSchema: any;
    outputSchema: any;
    parametersSchema: any;
    createdBy: string;
  }): Promise<TransformationFunction> {
    return this.request<TransformationFunction>('/etl/transformations', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  // Data Sources and Targets
  async getDataSources(teamId: string, filters: {
    sourceType?: string;
    isActive?: boolean;
  } = {}): Promise<DataSource[]> {
    const params = new URLSearchParams();
    params.append('teamId', teamId);
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
    
    return this.request<DataSource[]>(`/etl/sources?${params.toString()}`);
  }

  async getDataTargets(teamId: string, filters: {
    targetType?: string;
    isActive?: boolean;
  } = {}): Promise<DataTarget[]> {
    const params = new URLSearchParams();
    params.append('teamId', teamId);
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
    
    return this.request<DataTarget[]>(`/etl/targets?${params.toString()}`);
  }

  // Pipeline Templates
  async getPipelineTemplates(filters: {
    category?: string;
    isPublic?: boolean;
    isFeatured?: boolean;
    teamId?: string;
  } = {}): Promise<PipelineTemplate[]> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, String(value));
      }
    });
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<PipelineTemplate[]>(`/etl/templates${query}`);
  }

  async createPipelineTemplate(config: {
    name: string;
    description: string;
    category: string;
    pipelineConfig: PipelineConfig;
    metadata: any;
    teamId: string;
    createdBy: string;
  }): Promise<PipelineTemplate> {
    return this.request<PipelineTemplate>('/etl/templates', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  // Metrics and Analytics
  async getPipelineMetrics(
    pipelineId: string, 
    timeRange: { start: Date; end: Date }
  ): Promise<PipelineMetrics> {
    const params = new URLSearchParams();
    params.append('start', timeRange.start.toISOString());
    params.append('end', timeRange.end.toISOString());
    
    return this.request<PipelineMetrics>(`/etl/pipelines/${pipelineId}/metrics?${params.toString()}`);
  }

  async getSystemMetrics(timeRange: { start: Date; end: Date }): Promise<SystemMetrics> {
    const params = new URLSearchParams();
    params.append('start', timeRange.start.toISOString());
    params.append('end', timeRange.end.toISOString());
    
    return this.request<SystemMetrics>(`/etl/metrics?${params.toString()}`);
  }

  // Real-time Events (WebSocket)
  connectToExecution(pipelineId: string, onMessage: (event: any) => void): WebSocket {
    const ws = new WebSocket(
      `${this.baseUrl.replace('http', 'ws')}/etl/executions/stream?pipelineId=${pipelineId}`
    );
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };
    
    return ws;
  }

  // Utility Methods
  async testDataSourceConnection(sourceId: string): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>(`/etl/sources/${sourceId}/test`, {
      method: 'POST',
    });
  }

  async testDataTargetConnection(targetId: string): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>(`/etl/targets/${targetId}/test`, {
      method: 'POST',
    });
  }

  async previewDataSource(sourceId: string, limit: number = 10): Promise<any[]> {
    return this.request<any[]>(`/etl/sources/${sourceId}/preview?limit=${limit}`);
  }

  async previewDataTarget(targetId: string): Promise<any[]> {
    return this.request<any[]>(`/etl/targets/${targetId}/preview`);
  }

  // Export/Import
  async exportPipeline(pipelineId: string): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/etl/pipelines/${pipelineId}/export`, {
      headers: {
        ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` }),
      },
    });
    
    if (!response.ok) {
      throw new Error('Export failed');
    }
    
    return response.blob();
  }

  async importPipeline(file: File, teamId: string, userId: string): Promise<Pipeline> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('teamId', teamId);
    formData.append('userId', userId);
    
    const response = await fetch(`${this.baseUrl}/etl/pipelines/import`, {
      method: 'POST',
      headers: {
        ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` }),
      },
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Import failed' }));
      throw new Error(error.message || 'Import failed');
    }
    
    return response.json();
  }

  // Scheduling
  async schedulePipeline(pipelineId: string, schedule: any): Promise<boolean> {
    await this.request(`/etl/pipelines/${pipelineId}/schedule`, {
      method: 'PUT',
      body: JSON.stringify(schedule),
    });
    return true;
  }

  async getPipelineSchedule(pipelineId: string): Promise<any> {
    return this.request<any>(`/etl/pipelines/${pipelineId}/schedule`);
  }

  // Validation
  async validatePipelineConfig(config: PipelineConfig): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    return this.request<{
      isValid: boolean;
      errors: string[];
      warnings: string[];
    }>('/etl/pipelines/validate', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  // Performance Optimization
  async getPipelineOptimizationSuggestions(pipelineId: string): Promise<{
    suggestions: Array<{
      type: string;
      title: string;
      description: string;
      impact: 'low' | 'medium' | 'high';
      action: string;
    }>;
  }> {
    return this.request<{
      suggestions: Array<{
        type: string;
        title: string;
        description: string;
        impact: 'low' | 'medium' | 'high';
        action: string;
      }>;
    }>(`/etl/pipelines/${pipelineId}/optimize`);
  }

  // Versioning
  async getPipelineVersions(pipelineId: string): Promise<Array<{
    id: string;
    versionNumber: number;
    createdAt: Date;
    createdBy: string;
    isRollback: boolean;
  }>> {
    return this.request<Array<{
      id: string;
      versionNumber: number;
      createdAt: Date;
      createdBy: string;
      isRollback: boolean;
    }>>(`/etl/pipelines/${pipelineId}/versions`);
  }

  async rollbackPipelineVersion(
    pipelineId: string, 
    versionNumber: number,
    rolledBackBy: string
  ): Promise<boolean> {
    await this.request(`/etl/pipelines/${pipelineId}/rollback`, {
      method: 'POST',
      body: JSON.stringify({ versionNumber, rolledBackBy }),
    });
    return true;
  }

  // Data Quality
  async runDataQualityChecks(pipelineId: string): Promise<{
    checks: Array<{
      name: string;
      status: 'passed' | 'failed' | 'warning';
      message: string;
      score: number;
    }>;
    overallScore: number;
  }> {
    return this.request<{
      checks: Array<{
        name: string;
        status: 'passed' | 'failed' | 'warning';
        message: string;
        score: number;
      }>;
      overallScore: number;
    }>(`/etl/pipelines/${pipelineId}/quality`);
  }
}

// Create singleton instance
export const etlPipelineService = new ETLPipelineService();
export default etlPipelineService;