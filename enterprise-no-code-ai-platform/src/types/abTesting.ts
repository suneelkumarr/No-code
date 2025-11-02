// A/B Testing Framework Types

export interface Experiment {
  id: string;
  teamId: string;
  projectId: string;
  name: string;
  description?: string;
  hypothesis?: string;
  experimentType: 'ab_test' | 'multi_variant' | 'bandit';
  status: 'draft' | 'running' | 'paused' | 'completed' | 'stopped';
  allocationStrategy: {
    type: 'equal' | 'weighted' | 'adaptive' | 'thompson' | 'epsilon_greedy';
    config: Record<string, any>;
  };
  trafficDistribution: TrafficAllocation[];
  significanceLevel: number;
  minimumSampleSize: number;
  statisticalPower: number;
  startDate?: Date;
  endDate?: Date;
  maxDurationDays: number;
  banditConfig?: Record<string, any>;
  targetingRules?: Record<string, any>;
  exclusionRules?: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  // Computed fields
  totalSessions?: number;
  totalUsers?: number;
  variantCount?: number;
}

export interface TrafficAllocation {
  variantId: string;
  percentage: number;
}

export interface Variant {
  id: string;
  experimentId: string;
  name: string;
  displayName: string;
  description?: string;
  variantType: 'control' | 'treatment' | 'winner' | 'loser';
  modelConfig: Record<string, any>;
  modelId?: string;
  featureFlags?: Record<string, any>;
  trafficAllocation: number;
  isActive: boolean;
  isControl: boolean;
  createdAt: Date;
  updatedAt: Date;
  // Computed fields
  totalSessions?: number;
  totalUsers?: number;
  conversions?: number;
  conversionRate?: number;
  avgPerformance?: number;
  avgEngagement?: number;
}

export interface ExperimentMetric {
  experimentId: string;
  variantId: string;
  sessionId: string;
  userId?: string;
  metricName: string;
  metricType: 'conversion' | 'revenue' | 'engagement' | 'performance';
  value: number;
  normalizedValue?: number;
  properties?: Record<string, any>;
  recordedAt: Date;
}

export interface StatisticalResult {
  testType: string;
  pValue: number;
  zScore?: number;
  tStatistic?: number;
  effectSize?: number;
  confidenceInterval?: {
    lower: number;
    upper: number;
  };
  isSignificant: boolean;
  confidenceLevel: number;
  controlSampleSize?: number;
  treatmentSampleSize?: number;
}

export interface ExperimentAlert {
  id: string;
  experimentId: string;
  alertType: 'significance_reached' | 'sample_size_achieved' | 'performance_degradation' | 'experiment_completed';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  metricName?: string;
  alertData?: Record<string, any>;
  isResolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
  createdAt: Date;
}

export interface ExperimentInsight {
  id?: string;
  experimentId: string;
  insightType: 'performance' | 'statistical' | 'operational';
  title: string;
  description: string;
  priority: 1 | 2 | 3; // 1=high, 2=medium, 3=low
  recommendation?: string;
  actionRequired: boolean;
  supportingData?: Record<string, any>;
  isActedUpon: boolean;
  createdAt?: Date;
}

export interface RealTimeMetrics {
  experimentId: string;
  variants: VariantMetrics[];
  lastUpdated: Date;
}

export interface VariantMetrics {
  variantId: string;
  variantName: string;
  totalSessions: number;
  totalUsers: number;
  conversions: number;
  conversionRate: number;
  avgPerformance: number;
  engagementEvents: number;
  avgEngagement: number;
}

export interface ExperimentSession {
  id: string;
  experimentId: string;
  userId?: string;
  sessionId: string;
  deviceId?: string;
  ipAddress?: string;
  userAgent?: string;
  variantId: string;
  assignedAt: Date;
  properties: Record<string, any>;
}

export interface ExperimentEvent {
  id: string;
  experimentId: string;
  variantId: string;
  sessionId: string;
  eventType: 'assignment' | 'metric_event' | 'session_start' | 'session_end';
  eventName: string;
  properties: Record<string, any>;
  createdAt: Date;
}

export interface ExperimentFormData {
  name: string;
  description?: string;
  hypothesis?: string;
  experimentType: 'ab_test' | 'multi_variant' | 'bandit';
  allocationStrategy: {
    type: 'equal' | 'weighted' | 'adaptive' | 'thompson' | 'epsilon_greedy';
    config: Record<string, any>;
  };
  significanceLevel: number;
  minimumSampleSize: number;
  statisticalPower: number;
  maxDurationDays: number;
  trafficDistribution: Array<{
    variantId: string;
    percentage: number;
  }>;
  targetingRules?: Record<string, any>;
  exclusionRules?: string[];
  variants: VariantFormData[];
}

export interface VariantFormData {
  name: string;
  displayName: string;
  description?: string;
  variantType: 'control' | 'treatment' | 'winner' | 'loser';
  modelConfig: Record<string, any>;
  modelId?: string;
  featureFlags?: Record<string, any>;
  trafficAllocation: number;
  isControl: boolean;
}

export interface ExperimentCreationState {
  step: number;
  totalSteps: number;
  isSubmitting: boolean;
  errors: Record<string, string>;
}

export interface ExperimentListFilters {
  status?: Experiment['status'][];
  experimentType?: Experiment['experimentType'][];
  teamId?: string;
  projectId?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface ExperimentListState {
  experiments: Experiment[];
  filteredExperiments: Experiment[];
  filters: ExperimentListFilters;
  isLoading: boolean;
  error: string | null;
  selectedExperiment: Experiment | null;
}

export interface ABTestDashboardState {
  experiments: ExperimentListState;
  activeExperiment: Experiment | null;
  realTimeMetrics: RealTimeMetrics | null;
  alerts: ExperimentAlert[];
  insights: ExperimentInsight[];
  statisticalAnalysis: Record<string, StatisticalResult[]>;
  isLoading: boolean;
  error: string | null;
}

export interface ExperimentComparison {
  experimentId: string;
  variants: {
    control: Variant | null;
    treatments: Variant[];
  };
  statisticalResults: StatisticalResult[];
  performanceComparison: {
    metric: string;
    improvement: number;
    significance: boolean;
  }[];
  recommendations: string[];
}

// Chart data interfaces
export interface ChartData {
  labels: string[];
  datasets: Dataset[];
}

export interface Dataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  fill?: boolean;
}

export interface TimeSeriesData {
  timestamp: Date;
  value: number;
  variantId?: string;
  metricName?: string;
}

export interface ExperimentTimeline {
  milestones: Array<{
    date: Date;
    event: string;
    description: string;
    importance: 'low' | 'medium' | 'high';
  }>;
  currentDate: Date;
}

export interface ExperimentReport {
  experimentId: string;
  generatedAt: Date;
  summary: {
    status: Experiment['status'];
    duration: number;
    totalParticipants: number;
    totalVariants: number;
    winner?: Variant;
    improvement?: number;
    significance?: StatisticalResult;
  };
  results: {
    variantPerformance: Array<{
      variant: Variant;
      metrics: VariantMetrics;
      statisticalAnalysis: StatisticalResult[];
    }>;
    insights: ExperimentInsight[];
    recommendations: string[];
  };
  appendix: {
    methodology: string;
    statisticalTests: string[];
    dataQuality: {
      sampleSizeAdequate: boolean;
      distributionBalanced: boolean;
      noDataQualityIssues: boolean;
    };
  };
}