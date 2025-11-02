/**
 * Comprehensive A/B Testing Framework Service
 * 
 * Features:
 * - Database schema for experiments, variants, and statistical analysis
 * - Experiment management with creation, modification, and lifecycle
 * - Traffic splitting with consistent user assignment
 * - Statistical significance testing with multiple test types
 * - Experiment monitoring with real-time results tracking
 * - Multi-armed bandit algorithms for adaptive allocation
 * - Experiment rollback and safety controls
 * - Comprehensive experiment reporting with visualizations
 * - Experiment template library for common use cases
 * - Integration with analytics platforms for data correlation
 */

import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

// Types and Interfaces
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

export interface BanditState {
  variantId: string;
  reward: number;
  confidence: number;
  iterations: number;
  lastUpdated: Date;
}

export interface ExperimentTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  experimentType: Experiment['experimentType'];
  template: Partial<Experiment>;
  createdAt: Date;
  createdBy: string;
  isPublic: boolean;
  usageCount: number;
}

export class ABTestingService {
  private static instance: ABTestingService;
  private db: any; // Database connection - replace with actual DB implementation

  private constructor() {
    this.initializeDatabase();
  }

  public static getInstance(): ABTestingService {
    if (!ABTestingService.instance) {
      ABTestingService.instance = new ABTestingService();
    }
    return ABTestingService.instance;
  }

  private async initializeDatabase(): Promise<void> {
    // Initialize database schema and connections
    try {
      await this.createDatabaseSchema();
      console.log('A/B Testing database schema initialized');
    } catch (error) {
      console.error('Failed to initialize database schema:', error);
    }
  }

  private async createDatabaseSchema(): Promise<void> {
    const schemas = [
      // Experiments table
      `
        CREATE TABLE IF NOT EXISTS experiments (
          id VARCHAR(255) PRIMARY KEY,
          team_id VARCHAR(255) NOT NULL,
          project_id VARCHAR(255) NOT NULL,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          hypothesis TEXT,
          experiment_type ENUM('ab_test', 'multi_variant', 'bandit') NOT NULL,
          status ENUM('draft', 'running', 'paused', 'completed', 'stopped') NOT NULL DEFAULT 'draft',
          allocation_strategy JSON NOT NULL,
          traffic_distribution JSON NOT NULL,
          significance_level DECIMAL(5,4) NOT NULL DEFAULT 0.05,
          minimum_sample_size INT NOT NULL DEFAULT 100,
          statistical_power DECIMAL(5,4) NOT NULL DEFAULT 0.8,
          start_date TIMESTAMP,
          end_date TIMESTAMP,
          max_duration_days INT NOT NULL DEFAULT 14,
          bandit_config JSON,
          targeting_rules JSON,
          exclusion_rules JSON,
          created_by VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_team_project (team_id, project_id),
          INDEX idx_status (status),
          INDEX idx_dates (start_date, end_date)
        )
      `,
      // Variants table
      `
        CREATE TABLE IF NOT EXISTS variants (
          id VARCHAR(255) PRIMARY KEY,
          experiment_id VARCHAR(255) NOT NULL,
          name VARCHAR(255) NOT NULL,
          display_name VARCHAR(255) NOT NULL,
          description TEXT,
          variant_type ENUM('control', 'treatment', 'winner', 'loser') NOT NULL,
          model_config JSON NOT NULL,
          model_id VARCHAR(255),
          feature_flags JSON,
          traffic_allocation DECIMAL(5,2) NOT NULL,
          is_active BOOLEAN DEFAULT TRUE,
          is_control BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE,
          INDEX idx_experiment (experiment_id),
          INDEX idx_type (variant_type)
        )
      `,
      // Experiment sessions table
      `
        CREATE TABLE IF NOT EXISTS experiment_sessions (
          id VARCHAR(255) PRIMARY KEY,
          experiment_id VARCHAR(255) NOT NULL,
          user_id VARCHAR(255),
          session_id VARCHAR(255) NOT NULL,
          device_id VARCHAR(255),
          ip_address VARCHAR(45),
          user_agent TEXT,
          variant_id VARCHAR(255) NOT NULL,
          assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          properties JSON,
          INDEX idx_experiment (experiment_id),
          INDEX idx_user (user_id),
          INDEX idx_session (session_id),
          INDEX idx_variant (variant_id),
          UNIQUE KEY unique_assignment (experiment_id, session_id)
        )
      `,
      // Metrics table
      `
        CREATE TABLE IF NOT EXISTS experiment_metrics (
          id VARCHAR(255) PRIMARY KEY,
          experiment_id VARCHAR(255) NOT NULL,
          variant_id VARCHAR(255) NOT NULL,
          session_id VARCHAR(255) NOT NULL,
          user_id VARCHAR(255),
          metric_name VARCHAR(255) NOT NULL,
          metric_type ENUM('conversion', 'revenue', 'engagement', 'performance') NOT NULL,
          value DECIMAL(10,4) NOT NULL,
          normalized_value DECIMAL(10,4),
          properties JSON,
          recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_experiment (experiment_id),
          INDEX idx_variant (variant_id),
          INDEX idx_session (session_id),
          INDEX idx_metric_type (metric_type),
          INDEX idx_user (user_id)
        )
      `,
      // Statistical results table
      `
        CREATE TABLE IF NOT EXISTS statistical_results (
          id VARCHAR(255) PRIMARY KEY,
          experiment_id VARCHAR(255) NOT NULL,
          test_type VARCHAR(255) NOT NULL,
          p_value DECIMAL(10,8),
          z_score DECIMAL(10,6),
          t_statistic DECIMAL(10,6),
          effect_size DECIMAL(10,6),
          confidence_interval JSON,
          is_significant BOOLEAN DEFAULT FALSE,
          confidence_level DECIMAL(5,4) NOT NULL,
          control_sample_size INT,
          treatment_sample_size INT,
          calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_experiment (experiment_id),
          INDEX idx_significance (is_significant)
        )
      `,
      // Alerts table
      `
        CREATE TABLE IF NOT EXISTS experiment_alerts (
          id VARCHAR(255) PRIMARY KEY,
          experiment_id VARCHAR(255) NOT NULL,
          alert_type ENUM('significance_reached', 'sample_size_achieved', 'performance_degradation', 'experiment_completed') NOT NULL,
          severity ENUM('info', 'warning', 'critical') NOT NULL,
          title VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          metric_name VARCHAR(255),
          alert_data JSON,
          is_resolved BOOLEAN DEFAULT FALSE,
          resolved_at TIMESTAMP NULL,
          resolved_by VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_experiment (experiment_id),
          INDEX idx_severity (severity),
          INDEX idx_resolved (is_resolved)
        )
      `,
      // Templates table
      `
        CREATE TABLE IF NOT EXISTS experiment_templates (
          id VARCHAR(255) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          category VARCHAR(255) NOT NULL,
          experiment_type ENUM('ab_test', 'multi_variant', 'bandit') NOT NULL,
          template JSON NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by VARCHAR(255) NOT NULL,
          is_public BOOLEAN DEFAULT FALSE,
          usage_count INT DEFAULT 0
        )
      `,
      // Bandit state table
      `
        CREATE TABLE IF NOT EXISTS bandit_state (
          id VARCHAR(255) PRIMARY KEY,
          experiment_id VARCHAR(255) NOT NULL,
          variant_id VARCHAR(255) NOT NULL,
          reward DECIMAL(10,4) NOT NULL DEFAULT 0,
          confidence DECIMAL(10,6) NOT NULL DEFAULT 0,
          iterations INT DEFAULT 0,
          last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE,
          FOREIGN KEY (variant_id) REFERENCES variants(id) ON DELETE CASCADE,
          UNIQUE KEY unique_experiment_variant (experiment_id, variant_id)
        )
      `
    ];

    // Execute all schema creation queries
    for (const schema of schemas) {
      try {
        await this.db.execute(schema);
      } catch (error) {
        console.error('Failed to create schema:', error);
        throw error;
      }
    }
  }

  // Experiment Management
  async createExperiment(experimentData: Omit<Experiment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Experiment> {
    const experiment: Experiment = {
      ...experimentData,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    try {
      await this.db.execute(
        `INSERT INTO experiments (id, team_id, project_id, name, description, hypothesis, 
           experiment_type, status, allocation_strategy, traffic_distribution, significance_level,
           minimum_sample_size, statistical_power, max_duration_days, bandit_config, targeting_rules,
           exclusion_rules, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          experiment.id,
          experiment.teamId,
          experiment.projectId,
          experiment.name,
          experiment.description,
          experiment.hypothesis,
          experiment.experimentType,
          experiment.status,
          JSON.stringify(experiment.allocationStrategy),
          JSON.stringify(experiment.trafficDistribution),
          experiment.significanceLevel,
          experiment.minimumSampleSize,
          experiment.statisticalPower,
          experiment.maxDurationDays,
          JSON.stringify(experiment.banditConfig),
          JSON.stringify(experiment.targetingRules),
          JSON.stringify(experiment.exclusionRules),
          experiment.createdBy,
        ]
      );

      return experiment;
    } catch (error) {
      console.error('Failed to create experiment:', error);
      throw new Error('Failed to create experiment');
    }
  }

  async updateExperiment(experimentId: string, updates: Partial<Experiment>): Promise<Experiment> {
    const existing = await this.getExperiment(experimentId);
    if (!existing) {
      throw new Error('Experiment not found');
    }

    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };

    const setClause = this.buildUpdateClause(updates);
    const values = Object.values(updates);
    values.push(experimentId);

    try {
      await this.db.execute(
        `UPDATE experiments SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        values
      );

      return updated;
    } catch (error) {
      console.error('Failed to update experiment:', error);
      throw new Error('Failed to update experiment');
    }
  }

  async getExperiment(experimentId: string): Promise<Experiment | null> {
    try {
      const result = await this.db.execute(
        'SELECT * FROM experiments WHERE id = ?',
        [experimentId]
      );

      if (result.length === 0) return null;

      const row = result[0];
      return {
        ...row,
        allocationStrategy: JSON.parse(row.allocation_strategy),
        trafficDistribution: JSON.parse(row.traffic_distribution),
        banditConfig: row.bandit_config ? JSON.parse(row.bandit_config) : undefined,
        targetingRules: row.targeting_rules ? JSON.parse(row.targeting_rules) : undefined,
        exclusionRules: row.exclusion_rules ? JSON.parse(row.exclusion_rules) : undefined,
        startDate: row.start_date,
        endDate: row.end_date,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    } catch (error) {
      console.error('Failed to get experiment:', error);
      throw new Error('Failed to get experiment');
    }
  }

  async listExperiments(filters?: {
    teamId?: string;
    projectId?: string;
    status?: string[];
    experimentType?: string[];
  }): Promise<Experiment[]> {
    try {
      let query = 'SELECT * FROM experiments WHERE 1=1';
      const params: any[] = [];

      if (filters?.teamId) {
        query += ' AND team_id = ?';
        params.push(filters.teamId);
      }

      if (filters?.projectId) {
        query += ' AND project_id = ?';
        params.push(filters.projectId);
      }

      if (filters?.status && filters.status.length > 0) {
        query += ` AND status IN (${filters.status.map(() => '?').join(',')})`;
        params.push(...filters.status);
      }

      if (filters?.experimentType && filters.experimentType.length > 0) {
        query += ` AND experiment_type IN (${filters.experimentType.map(() => '?').join(',')})`;
        params.push(...filters.experimentType);
      }

      query += ' ORDER BY created_at DESC';

      const result = await this.db.execute(query, params);
      return result.map(row => ({
        ...row,
        allocationStrategy: JSON.parse(row.allocation_strategy),
        trafficDistribution: JSON.parse(row.traffic_distribution),
        banditConfig: row.bandit_config ? JSON.parse(row.bandit_config) : undefined,
        targetingRules: row.targeting_rules ? JSON.parse(row.targeting_rules) : undefined,
        exclusionRules: row.exclusion_rules ? JSON.parse(row.exclusion_rules) : undefined,
        startDate: row.start_date,
        endDate: row.end_date,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    } catch (error) {
      console.error('Failed to list experiments:', error);
      throw new Error('Failed to list experiments');
    }
  }

  // Variant Management
  async createVariant(variantData: Omit<Variant, 'id' | 'createdAt' | 'updatedAt'>): Promise<Variant> {
    const variant: Variant = {
      ...variantData,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    try {
      await this.db.execute(
        `INSERT INTO variants (id, experiment_id, name, display_name, description, variant_type,
           model_config, model_id, feature_flags, traffic_allocation, is_active, is_control)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          variant.id,
          variant.experimentId,
          variant.name,
          variant.displayName,
          variant.description,
          variant.variantType,
          JSON.stringify(variant.modelConfig),
          variant.modelId,
          JSON.stringify(variant.featureFlags),
          variant.trafficAllocation,
          variant.isActive,
          variant.isControl,
        ]
      );

      return variant;
    } catch (error) {
      console.error('Failed to create variant:', error);
      throw new Error('Failed to create variant');
    }
  }

  async getVariants(experimentId: string): Promise<Variant[]> {
    try {
      const result = await this.db.execute(
        'SELECT * FROM variants WHERE experiment_id = ? ORDER BY is_control DESC, created_at ASC',
        [experimentId]
      );

      return result.map(row => ({
        ...row,
        modelConfig: JSON.parse(row.model_config),
        featureFlags: row.feature_flags ? JSON.parse(row.feature_flags) : undefined,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    } catch (error) {
      console.error('Failed to get variants:', error);
      throw new Error('Failed to get variants');
    }
  }

  // Traffic Splitting and User Assignment
  async assignUserToVariant(
    experimentId: string,
    sessionData: {
      userId?: string;
      sessionId: string;
      deviceId?: string;
      ipAddress?: string;
      userAgent?: string;
      properties?: Record<string, any>;
    }
  ): Promise<{ session: ExperimentSession; variant: Variant }> {
    try {
      const experiment = await this.getExperiment(experimentId);
      if (!experiment) {
        throw new Error('Experiment not found');
      }

      if (experiment.status !== 'running') {
        throw new Error('Experiment is not running');
      }

      // Check if user already assigned
      const existingAssignment = await this.db.execute(
        'SELECT * FROM experiment_sessions WHERE experiment_id = ? AND session_id = ?',
        [experimentId, sessionData.sessionId]
      );

      if (existingAssignment.length > 0) {
        const assignment = existingAssignment[0];
        const variant = await this.getVariant(assignment.variant_id);
        return {
          session: {
            ...assignment,
            assignedAt: new Date(assignment.assigned_at),
            properties: assignment.properties ? JSON.parse(assignment.properties) : {},
          },
          variant: variant!,
        };
      }

      // Check targeting rules
      const targetingPassed = this.evaluateTargetingRules(sessionData.properties || {});
      if (!targetingPassed) {
        // Assign to control if not targeting
        const variants = await this.getVariants(experimentId);
        const controlVariant = variants.find(v => v.isControl) || variants[0];
        return this.createAssignment(experimentId, sessionData, controlVariant);
      }

      // Check exclusion rules
      const exclusionMatched = this.evaluateExclusionRules(sessionData);
      if (exclusionMatched) {
        const variants = await this.getVariants(experimentId);
        const controlVariant = variants.find(v => v.isControl) || variants[0];
        return this.createAssignment(experimentId, sessionData, controlVariant);
      }

      // Assign variant based on allocation strategy
      const variant = await this.assignVariantByStrategy(experiment, sessionData);
      return this.createAssignment(experimentId, sessionData, variant);
    } catch (error) {
      console.error('Failed to assign user to variant:', error);
      throw new Error('Failed to assign user to variant');
    }
  }

  private async assignVariantByStrategy(
    experiment: Experiment,
    sessionData: any
  ): Promise<Variant> {
    const variants = await this.getVariants(experiment.id);
    const activeVariants = variants.filter(v => v.isActive);

    switch (experiment.allocationStrategy.type) {
      case 'equal':
        return this.assignEqual(variants, sessionData.sessionId);
      
      case 'weighted':
        return this.assignWeighted(variants, experiment.trafficDistribution);
      
      case 'adaptive':
        return this.assignAdaptive(experiment.id, variants);
      
      case 'thompson':
        return this.assignThompson(experiment.id, variants);
      
      case 'epsilon_greedy':
        return this.assignEpsilonGreedy(experiment.id, variants, sessionData.sessionId);
      
      default:
        return this.assignEqual(variants, sessionData.sessionId);
    }
  }

  private assignEqual(variants: Variant[], sessionId: string): Variant {
    const activeVariants = variants.filter(v => v.isActive);
    const hash = crypto.createHash('md5').update(sessionId).digest('hex');
    const index = parseInt(hash.substr(0, 8), 16) % activeVariants.length;
    return activeVariants[index];
  }

  private assignWeighted(variants: Variant[], trafficDistribution: TrafficAllocation[]): Variant {
    const hash = crypto.createHash('md5').update(`${Date.now()}-${Math.random()}`).digest('hex');
    const hashInt = parseInt(hash.substr(0, 8), 16) / Math.pow(16, 8);
    
    let cumulative = 0;
    for (const distribution of trafficDistribution) {
      cumulative += distribution.percentage / 100;
      if (hashInt <= cumulative) {
        return variants.find(v => v.id === distribution.variantId)!;
      }
    }
    
    return variants[0]; // Fallback
  }

  private async assignAdaptive(experimentId: string, variants: Variant[]): Promise<Variant> {
    // Get current performance metrics
    const metrics = await this.getVariantMetrics(experimentId);
    const activeVariants = variants.filter(v => v.isActive);

    // Calculate conversion rates and assign based on best performance
    const conversionRates = activeVariants.map(variant => {
      const metric = metrics.find(m => m.variantId === variant.id);
      return {
        variant,
        rate: metric?.conversionRate || 0,
      };
    });

    // Sort by conversion rate and assign more traffic to better performing variants
    const bestVariant = conversionRates.reduce((best, current) => 
      current.rate > best.rate ? current : best
    );

    return bestVariant.variant;
  }

  private async assignThompson(experimentId: string, variants: Variant[]): Promise<Variant> {
    // Thompson Sampling for multi-armed bandit
    const banditStates = await this.getBanditStates(experimentId);
    const activeVariants = variants.filter(v => v.isActive);

    const samples = activeVariants.map(variant => {
      const state = banditStates.find(s => s.variantId === variant.id);
      const alpha = state ? state.reward + 1 : 1;
      const beta = state ? (state.iterations - state.reward + 1) : 1;
      
      // Beta distribution sampling (simplified)
      const sample = this.betaSample(alpha, beta);
      return { variant, sample };
    });

    return samples.reduce((best, current) => 
      current.sample > best.sample ? current : best
    ).variant;
  }

  private assignEpsilonGreedy(experimentId: string, variants: Variant[], sessionId: string): Variant {
    const hash = crypto.createHash('md5').update(sessionId).digest('hex');
    const randomValue = parseInt(hash.substr(0, 2), 16) / 255;
    
    const epsilon = 0.1; // 10% exploration
    const activeVariants = variants.filter(v => v.isActive);

    if (randomValue < epsilon) {
      // Exploration - random selection
      const index = parseInt(hash.substr(2, 2), 16) % activeVariants.length;
      return activeVariants[index];
    } else {
      // Exploitation - select best variant (simplified)
      return activeVariants[0];
    }
  }

  private betaSample(alpha: number, beta: number): number {
    // Simplified beta distribution sampling
    // In production, use proper statistical libraries
    const gamma1 = this.gammaSample(alpha, 1);
    const gamma2 = this.gammaSample(beta, 1);
    return gamma1 / (gamma1 + gamma2);
  }

  private gammaSample(shape: number, scale: number): number {
    // Simplified gamma distribution sampling
    return Math.random() * shape * scale;
  }

  private evaluateTargetingRules(properties: Record<string, any>): boolean {
    // Implement targeting rule evaluation
    // This is a simplified version - extend based on specific targeting needs
    return true; // For now, all users pass targeting
  }

  private evaluateExclusionRules(sessionData: any): boolean {
    // Implement exclusion rule evaluation
    // Check user agent, IP, device ID, etc.
    return false; // For now, no exclusions
  }

  private async createAssignment(
    experimentId: string,
    sessionData: any,
    variant: Variant
  ): Promise<{ session: ExperimentSession; variant: Variant }> {
    const session: ExperimentSession = {
      id: uuidv4(),
      experimentId,
      userId: sessionData.userId,
      sessionId: sessionData.sessionId,
      deviceId: sessionData.deviceId,
      ipAddress: sessionData.ipAddress,
      userAgent: sessionData.userAgent,
      variantId: variant.id,
      assignedAt: new Date(),
      properties: sessionData.properties || {},
    };

    try {
      await this.db.execute(
        `INSERT INTO experiment_sessions (id, experiment_id, user_id, session_id, device_id, 
           ip_address, user_agent, variant_id, properties)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          session.id,
          session.experimentId,
          session.userId,
          session.sessionId,
          session.deviceId,
          session.ipAddress,
          session.userAgent,
          session.variantId,
          JSON.stringify(session.properties),
        ]
      );

      return { session, variant };
    } catch (error) {
      console.error('Failed to create assignment:', error);
      throw new Error('Failed to create assignment');
    }
  }

  // Statistical Analysis
  async performStatisticalAnalysis(
    experimentId: string,
    controlVariantId: string,
    treatmentVariantId: string,
    metricName: string = 'conversion_rate'
  ): Promise<StatisticalResult> {
    try {
      const controlMetrics = await this.getVariantMetricsForAnalysis(controlVariantId, metricName);
      const treatmentMetrics = await this.getVariantMetricsForAnalysis(treatmentVariantId, metricName);

      // Perform multiple statistical tests
      const results = {
        chiSquare: this.performChiSquareTest(controlMetrics, treatmentMetrics),
        tTest: this.performTTest(controlMetrics, treatmentMetrics),
        zTest: this.performZTest(controlMetrics, treatmentMetrics),
        bayesian: this.performBayesianAnalysis(controlMetrics, treatmentMetrics),
      };

      // Use the most appropriate test based on sample size and distribution
      const sampleSize = Math.min(controlMetrics.length, treatmentMetrics.length);
      let selectedTest: string;
      let result: any;

      if (sampleSize > 30 && this.isNormallyDistributed(controlMetrics) && this.isNormallyDistributed(treatmentMetrics)) {
        selectedTest = 'zTest';
        result = results.zTest;
      } else if (sampleSize > 20) {
        selectedTest = 'tTest';
        result = results.tTest;
      } else {
        selectedTest = 'chiSquare';
        result = results.chiSquare;
      }

      return {
        testType: selectedTest,
        pValue: result.pValue,
        zScore: result.zScore,
        tStatistic: result.tStatistic,
        effectSize: result.effectSize,
        confidenceInterval: result.confidenceInterval,
        isSignificant: result.pValue < 0.05,
        confidenceLevel: (1 - result.pValue) * 100,
        controlSampleSize: controlMetrics.length,
        treatmentSampleSize: treatmentMetrics.length,
      };
    } catch (error) {
      console.error('Failed to perform statistical analysis:', error);
      throw new Error('Failed to perform statistical analysis');
    }
  }

  private performChiSquareTest(control: any[], treatment: any[]): any {
    const contingencyTable = [
      [control.filter(c => c.value > 0).length, control.length - control.filter(c => c.value > 0).length],
      [treatment.filter(c => c.value > 0).length, treatment.length - treatment.filter(c => c.value > 0).length],
    ];

    const chiSquare = this.calculateChiSquare(contingencyTable);
    const pValue = 1 - this.chiSquareCDF(chiSquare, 1);

    return {
      pValue,
      chiSquare,
      effectSize: this.calculateCramerV(contingencyTable),
    };
  }

  private performTTest(control: any[], treatment: any[]): any {
    const controlMean = control.reduce((sum, c) => sum + c.value, 0) / control.length;
    const treatmentMean = treatment.reduce((sum, t) => sum + t.value, 0) / treatment.length;
    
    const controlVariance = control.reduce((sum, c) => sum + Math.pow(c.value - controlMean, 2), 0) / (control.length - 1);
    const treatmentVariance = treatment.reduce((sum, t) => sum + Math.pow(t.value - treatmentMean, 2), 0) / (treatment.length - 1);
    
    const pooledVariance = ((control.length - 1) * controlVariance + (treatment.length - 1) * treatmentVariance) / 
                          (control.length + treatment.length - 2);
    
    const tStatistic = (treatmentMean - controlMean) / Math.sqrt(pooledVariance * (1/control.length + 1/treatment.length));
    const degreesOfFreedom = control.length + treatment.length - 2;
    
    const pValue = 2 * (1 - this.tCDF(Math.abs(tStatistic), degreesOfFreedom));
    
    return {
      pValue,
      tStatistic,
      effectSize: (treatmentMean - controlMean) / Math.sqrt(pooledVariance),
      confidenceInterval: {
        lower: (treatmentMean - controlMean) - 1.96 * Math.sqrt(pooledVariance * (1/control.length + 1/treatment.length)),
        upper: (treatmentMean - controlMean) + 1.96 * Math.sqrt(pooledVariance * (1/control.length + 1/treatment.length)),
      },
    };
  }

  private performZTest(control: any[], treatment: any[]): any {
    const controlMean = control.reduce((sum, c) => sum + c.value, 0) / control.length;
    const treatmentMean = treatment.reduce((sum, t) => sum + t.value, 0) / treatment.length;
    
    const controlVariance = control.reduce((sum, c) => sum + Math.pow(c.value - controlMean, 2), 0) / control.length;
    const treatmentVariance = treatment.reduce((sum, t) => sum + Math.pow(t.value - treatmentMean, 2), 0) / treatment.length;
    
    const pooledSE = Math.sqrt(controlVariance/control.length + treatmentVariance/treatment.length);
    const zScore = (treatmentMean - controlMean) / pooledSE;
    const pValue = 2 * (1 - this.standardNormalCDF(Math.abs(zScore)));
    
    return {
      pValue,
      zScore,
      effectSize: (treatmentMean - controlMean) / Math.sqrt((controlVariance + treatmentVariance) / 2),
      confidenceInterval: {
        lower: (treatmentMean - controlMean) - 1.96 * pooledSE,
        upper: (treatmentMean - controlMean) + 1.96 * pooledSE,
      },
    };
  }

  private performBayesianAnalysis(control: any[], treatment: any[]): any {
    // Simplified Bayesian analysis using Beta-Binomial conjugate prior
    const controlSuccess = control.filter(c => c.value > 0).length;
    const treatmentSuccess = treatment.filter(t => t.value > 0).length;
    
    // Beta distribution parameters (assuming uniform prior)
    const alpha1 = controlSuccess + 1;
    const beta1 = control.length - controlSuccess + 1;
    
    const alpha2 = treatmentSuccess + 1;
    const beta2 = treatment.length - treatmentSuccess + 1;
    
    // Calculate probability that treatment is better than control
    const probabilityTreatmentBetter = this.betaProbability(alpha1, beta1, alpha2, beta2);
    
    // Calculate posterior means
    const controlMean = alpha1 / (alpha1 + beta1);
    const treatmentMean = alpha2 / (alpha2 + beta2);
    
    return {
      pValue: 1 - probabilityTreatmentBetter,
      effectSize: treatmentMean - controlMean,
      confidenceInterval: {
        lower: treatmentMean - 1.96 * Math.sqrt((alpha2 * beta2) / ((alpha2 + beta2) ** 2 * (alpha2 + beta2 + 1))),
        upper: treatmentMean + 1.96 * Math.sqrt((alpha2 * beta2) / ((alpha2 + beta2) ** 2 * (alpha2 + beta2 + 1))),
      },
    };
  }

  // Metric Collection and Real-time Monitoring
  async recordMetric(metricData: Omit<ExperimentMetric, 'id' | 'recordedAt'>): Promise<ExperimentMetric> {
    const metric: ExperimentMetric = {
      ...metricData,
      id: uuidv4(),
      recordedAt: new Date(),
    };

    try {
      await this.db.execute(
        `INSERT INTO experiment_metrics (id, experiment_id, variant_id, session_id, user_id, 
           metric_name, metric_type, value, normalized_value, properties)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          metric.id,
          metric.experimentId,
          metric.variantId,
          metric.sessionId,
          metric.userId,
          metric.metricName,
          metric.metricType,
          metric.value,
          metric.normalizedValue,
          JSON.stringify(metric.properties),
        ]
      );

      return metric;
    } catch (error) {
      console.error('Failed to record metric:', error);
      throw new Error('Failed to record metric');
    }
  }

  async getRealTimeMetrics(experimentId: string): Promise<any> {
    try {
      const variants = await this.getVariants(experimentId);
      const metrics = [];

      for (const variant of variants) {
        const result = await this.db.execute(
          `SELECT 
             COUNT(DISTINCT session_id) as totalSessions,
             COUNT(DISTINCT user_id) as totalUsers,
             COUNT(CASE WHEN metric_name = 'conversion' AND value > 0 THEN 1 END) as conversions,
             AVG(CASE WHEN metric_name = 'performance' THEN value END) as avgPerformance,
             COUNT(CASE WHEN metric_name = 'engagement' THEN 1 END) as engagementEvents,
             AVG(CASE WHEN metric_name = 'engagement' THEN value END) as avgEngagement
           FROM experiment_metrics 
           WHERE experiment_id = ? AND variant_id = ?
           AND recorded_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
          [experimentId, variant.id]
        );

        const data = result[0];
        const conversionRate = data.totalSessions > 0 ? data.conversions / data.totalSessions : 0;

        metrics.push({
          variantId: variant.id,
          variantName: variant.displayName,
          totalSessions: data.totalSessions,
          totalUsers: data.totalUsers,
          conversions: data.conversions,
          conversionRate,
          avgPerformance: data.avgPerformance || 0,
          engagementEvents: data.engagementEvents,
          avgEngagement: data.avgEngagement || 0,
        });
      }

      return {
        experimentId,
        variants: metrics,
        lastUpdated: new Date(),
      };
    } catch (error) {
      console.error('Failed to get real-time metrics:', error);
      throw new Error('Failed to get real-time metrics');
    }
  }

  // Alert System
  async createAlert(alertData: Omit<ExperimentAlert, 'id' | 'createdAt' | 'isResolved'>): Promise<ExperimentAlert> {
    const alert: ExperimentAlert = {
      ...alertData,
      id: uuidv4(),
      isResolved: false,
      createdAt: new Date(),
    };

    try {
      await this.db.execute(
        `INSERT INTO experiment_alerts (id, experiment_id, alert_type, severity, title, message, 
           metric_name, alert_data)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          alert.id,
          alert.experimentId,
          alert.alertType,
          alert.severity,
          alert.title,
          alert.message,
          alert.metricName,
          JSON.stringify(alert.alertData),
        ]
      );

      return alert;
    } catch (error) {
      console.error('Failed to create alert:', error);
      throw new Error('Failed to create alert');
    }
  }

  async checkForAlerts(experimentId: string): Promise<void> {
    try {
      const experiment = await this.getExperiment(experimentId);
      if (!experiment) return;

      const metrics = await this.getRealTimeMetrics(experimentId);
      const variants = metrics.variants;

      // Check significance achieved
      if (experiment.status === 'running') {
        const statisticalResult = await this.performStatisticalAnalysis(
          experimentId,
          variants[0].variantId,
          variants[1]?.variantId || variants[0].variantId
        );

        if (statisticalResult.isSignificant) {
          await this.createAlert({
            experimentId,
            alertType: 'significance_reached',
            severity: 'info',
            title: 'Statistical Significance Achieved',
            message: `The experiment has reached statistical significance (p-value: ${statisticalResult.pValue.toFixed(4)})`,
            metricName: 'conversion_rate',
          });
        }

        // Check sample size achievement
        const totalSessions = variants.reduce((sum, v) => sum + v.totalSessions, 0);
        if (totalSessions >= experiment.minimumSampleSize) {
          await this.createAlert({
            experimentId,
            alertType: 'sample_size_achieved',
            severity: 'info',
            title: 'Minimum Sample Size Achieved',
            message: `The experiment has reached the minimum sample size of ${experiment.minimumSampleSize}`,
          });
        }

        // Check for performance degradation
        const controlVariant = variants.find(v => variants[0].variantId === v.variantId);
        const treatmentVariants = variants.filter(v => v.variantId !== controlVariant?.variantId);
        
        for (const treatment of treatmentVariants) {
          if (treatment.conversionRate < (controlVariant?.conversionRate || 0) * 0.8) {
            await this.createAlert({
              experimentId,
              alertType: 'performance_degradation',
              severity: 'warning',
              title: 'Performance Degradation Detected',
              message: `Variant "${treatment.variantName}" shows ${Math.abs((treatment.conversionRate - (controlVariant?.conversionRate || 0)) / (controlVariant?.conversionRate || 1) * 100).toFixed(1)}% lower conversion rate`,
              metricName: 'conversion_rate',
            });
          }
        }
      }
    } catch (error) {
      console.error('Failed to check for alerts:', error);
    }
  }

  // Experiment Templates
  async createTemplate(templateData: {
    name: string;
    description: string;
    category: string;
    experimentType: Experiment['experimentType'];
    template: Partial<Experiment>;
    createdBy: string;
    isPublic?: boolean;
  }): Promise<ExperimentTemplate> {
    const template: ExperimentTemplate = {
      ...templateData,
      id: uuidv4(),
      createdAt: new Date(),
      usageCount: 0,
      isPublic: templateData.isPublic || false,
    };

    try {
      await this.db.execute(
        `INSERT INTO experiment_templates (id, name, description, category, experiment_type, 
           template, created_by, is_public) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          template.id,
          template.name,
          template.description,
          template.category,
          template.experimentType,
          JSON.stringify(template.template),
          template.createdBy,
          template.isPublic,
        ]
      );

      return template;
    } catch (error) {
      console.error('Failed to create template:', error);
      throw new Error('Failed to create template');
    }
  }

  async getTemplates(filters?: {
    category?: string;
    experimentType?: string;
    isPublic?: boolean;
  }): Promise<ExperimentTemplate[]> {
    try {
      let query = 'SELECT * FROM experiment_templates WHERE 1=1';
      const params: any[] = [];

      if (filters?.category) {
        query += ' AND category = ?';
        params.push(filters.category);
      }

      if (filters?.experimentType) {
        query += ' AND experiment_type = ?';
        params.push(filters.experimentType);
      }

      if (filters?.isPublic !== undefined) {
        query += ' AND is_public = ?';
        params.push(filters.isPublic);
      }

      query += ' ORDER BY usage_count DESC, created_at DESC';

      const result = await this.db.execute(query, params);
      return result.map(row => ({
        ...row,
        template: JSON.parse(row.template),
        createdAt: new Date(row.created_at),
      }));
    } catch (error) {
      console.error('Failed to get templates:', error);
      throw new Error('Failed to get templates');
    }
  }

  async incrementTemplateUsage(templateId: string): Promise<void> {
    try {
      await this.db.execute(
        'UPDATE experiment_templates SET usage_count = usage_count + 1 WHERE id = ?',
        [templateId]
      );
    } catch (error) {
      console.error('Failed to increment template usage:', error);
    }
  }

  // Analytics Integration
  async getExperimentAnalytics(experimentId: string, dateRange?: { start: Date; end: Date }): Promise<any> {
    try {
      let query = `
        SELECT 
          DATE_FORMAT(recorded_at, '%Y-%m-%d') as date,
          metric_name,
          metric_type,
          AVG(value) as avg_value,
          COUNT(*) as count
        FROM experiment_metrics 
        WHERE experiment_id = ?`;
      const params: any[] = [experimentId];

      if (dateRange) {
        query += ' AND recorded_at BETWEEN ? AND ?';
        params.push(dateRange.start, dateRange.end);
      }

      query += ' GROUP BY date, metric_name, metric_type ORDER BY date DESC';

      const result = await this.db.execute(query, params);
      return result;
    } catch (error) {
      console.error('Failed to get experiment analytics:', error);
      throw new Error('Failed to get experiment analytics');
    }
  }

  async exportExperimentData(experimentId: string, format: 'csv' | 'json' | 'xlsx'): Promise<any> {
    try {
      // Get experiment details
      const experiment = await this.getExperiment(experimentId);
      const variants = await this.getVariants(experimentId);
      const sessions = await this.db.execute(
        'SELECT * FROM experiment_sessions WHERE experiment_id = ? ORDER BY assigned_at DESC',
        [experimentId]
      );
      const metrics = await this.db.execute(
        'SELECT * FROM experiment_metrics WHERE experiment_id = ? ORDER BY recorded_at DESC',
        [experimentId]
      );

      const data = {
        experiment,
        variants,
        sessions: sessions.map(s => ({ ...s, properties: s.properties ? JSON.parse(s.properties) : {} })),
        metrics: metrics.map(m => ({ ...m, properties: m.properties ? JSON.parse(m.properties) : {} })),
        exportedAt: new Date(),
      };

      if (format === 'json') {
        return data;
      } else if (format === 'csv') {
        // Convert to CSV format
        return this.convertToCSV(data);
      } else if (format === 'xlsx') {
        // Convert to Excel format (requires additional library)
        return this.convertToExcel(data);
      }

      throw new Error('Unsupported export format');
    } catch (error) {
      console.error('Failed to export experiment data:', error);
      throw new Error('Failed to export experiment data');
    }
  }

  // Utility Methods
  private buildUpdateClause(updates: Partial<Experiment>): string {
    const fields = Object.keys(updates);
    return fields.map(field => {
      if (field === 'allocationStrategy' || field === 'trafficDistribution' || 
          field === 'banditConfig' || field === 'targetingRules' || field === 'exclusionRules') {
        return `${this.camelToSnakeCase(field)} = JSON(?)`;
      } else {
        return `${this.camelToSnakeCase(field)} = ?`;
      }
    }).join(', ');
  }

  private camelToSnakeCase(str: string): string {
    return str.replace(/([A-Z])/g, '_$1').toLowerCase();
  }

  private async getVariant(variantId: string): Promise<Variant | null> {
    try {
      const result = await this.db.execute('SELECT * FROM variants WHERE id = ?', [variantId]);
      if (result.length === 0) return null;

      const row = result[0];
      return {
        ...row,
        modelConfig: JSON.parse(row.model_config),
        featureFlags: row.feature_flags ? JSON.parse(row.feature_flags) : undefined,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    } catch (error) {
      console.error('Failed to get variant:', error);
      return null;
    }
  }

  private async getVariantMetrics(experimentId: string): Promise<any[]> {
    try {
      const result = await this.db.execute(
        `SELECT variant_id, 
                COUNT(*) as totalSessions,
                COUNT(CASE WHEN metric_name = 'conversion' AND value > 0 THEN 1 END) as conversions,
                AVG(CASE WHEN metric_name = 'performance' THEN value END) as avgPerformance
         FROM experiment_metrics 
         WHERE experiment_id = ? 
         GROUP BY variant_id`,
        [experimentId]
      );

      return result;
    } catch (error) {
      console.error('Failed to get variant metrics:', error);
      return [];
    }
  }

  private async getVariantMetricsForAnalysis(variantId: string, metricName: string): Promise<any[]> {
    try {
      const result = await this.db.execute(
        'SELECT * FROM experiment_metrics WHERE variant_id = ? AND metric_name = ? ORDER BY recorded_at ASC',
        [variantId, metricName]
      );

      return result;
    } catch (error) {
      console.error('Failed to get variant metrics for analysis:', error);
      return [];
    }
  }

  private async getBanditStates(experimentId: string): Promise<BanditState[]> {
    try {
      const result = await this.db.execute(
        'SELECT * FROM bandit_state WHERE experiment_id = ?',
        [experimentId]
      );

      return result.map(row => ({
        ...row,
        lastUpdated: new Date(row.last_updated),
      }));
    } catch (error) {
      console.error('Failed to get bandit states:', error);
      return [];
    }
  }

  // Statistical helper methods
  private isNormallyDistributed(data: any[]): boolean {
    // Simplified test for normality - use proper tests like Shapiro-Wilk in production
    return data.length > 30; // Rule of thumb
  }

  private calculateChiSquare(contingencyTable: number[][]): number {
    let chiSquare = 0;
    const rowSums = contingencyTable.map(row => row.reduce((a, b) => a + b, 0));
    const colSums = contingencyTable[0].map((_, j) => 
      contingencyTable.reduce((sum, row) => sum + row[j], 0)
    );
    const total = rowSums.reduce((a, b) => a + b, 0);

    for (let i = 0; i < contingencyTable.length; i++) {
      for (let j = 0; j < contingencyTable[i].length; j++) {
        const expected = (rowSums[i] * colSums[j]) / total;
        if (expected > 0) {
          chiSquare += Math.pow(contingencyTable[i][j] - expected, 2) / expected;
        }
      }
    }

    return chiSquare;
  }

  private calculateCramerV(contingencyTable: number[][]): number {
    const chiSquare = this.calculateChiSquare(contingencyTable);
    const total = contingencyTable.reduce((sum, row) => 
      sum + row.reduce((rowSum, val) => rowSum + val, 0), 0);
    const rows = contingencyTable.length;
    const cols = contingencyTable[0].length;
    const k = Math.min(rows - 1, cols - 1);
    
    return Math.sqrt(chiSquare / (total * k));
  }

  private chiSquareCDF(x: number, degreesOfFreedom: number): number {
    // Simplified chi-square CDF approximation
    // In production, use proper statistical libraries
    const k = degreesOfFreedom;
    const mean = k;
    const variance = 2 * k;
    
    return 0.5 * (1 + this.erf((x - mean) / Math.sqrt(2 * variance)));
  }

  private tCDF(x: number, degreesOfFreedom: number): number {
    // Simplified t-distribution CDF approximation
    // In production, use proper statistical libraries
    return 0.5 * (1 + this.erf(x / Math.sqrt(degreesOfFreedom)));
  }

  private standardNormalCDF(x: number): number {
    return 0.5 * (1 + this.erf(x / Math.sqrt(2)));
  }

  private erf(x: number): number {
    // Error function approximation
    const a1 =  0.254829592;
    const a2 = -0.284496736;
    const a3 =  1.421413741;
    const a4 = -1.453152027;
    const a5 =  1.061405429;
    const p  =  0.3275911;

    const sign = x < 0 ? -1 : 1;
    const absX = Math.abs(x);

    const t = 1.0 / (1.0 + p * absX);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);

    return sign * y;
  }

  private betaProbability(alpha1: number, beta1: number, alpha2: number, beta2: number): number {
    // Simplified probability that treatment > control
    // In production, use proper Beta distribution functions
    const mean1 = alpha1 / (alpha1 + beta1);
    const mean2 = alpha2 / (alpha2 + beta2);
    const var1 = (alpha1 * beta1) / ((alpha1 + beta1) ** 2 * (alpha1 + beta1 + 1));
    const var2 = (alpha2 * beta2) / ((alpha2 + beta2) ** 2 * (alpha2 + beta2 + 1));
    
    const diff = mean2 - mean1;
    const pooledVar = var1 + var2;
    
    return 0.5 * (1 + this.erf(diff / Math.sqrt(2 * pooledVar)));
  }

  private convertToCSV(data: any): string {
    // Convert experiment data to CSV format
    const csvLines = [];
    csvLines.push('Experiment Data Export');
    csvLines.push(`Generated: ${new Date().toISOString()}`);
    csvLines.push('');
    
    // Add experiment info
    csvLines.push('Experiment Details');
    csvLines.push('ID,Name,Type,Status,Created At');
    csvLines.push(`${data.experiment.id},${data.experiment.name},${data.experiment.experimentType},${data.experiment.status},${data.experiment.createdAt}`);
    csvLines.push('');
    
    // Add sessions data
    csvLines.push('Sessions');
    csvLines.push('Session ID,User ID,Variant ID,Assigned At,Properties');
    data.sessions.forEach((session: any) => {
      csvLines.push(`${session.session_id},${session.user_id},${session.variant_id},${session.assigned_at},"${JSON.stringify(session.properties)}"`);
    });
    csvLines.push('');
    
    // Add metrics data
    csvLines.push('Metrics');
    csvLines.push('Metric ID,Variant ID,Session ID,Metric Name,Type,Value,Recorded At,Properties');
    data.metrics.forEach((metric: any) => {
      csvLines.push(`${metric.id},${metric.variant_id},${metric.session_id},${metric.metric_name},${metric.metric_type},${metric.value},${metric.recorded_at},"${JSON.stringify(metric.properties)}"`);
    });

    return csvLines.join('\n');
  }

  private convertToExcel(data: any): any {
    // Convert to Excel format (requires additional library in production)
    // This is a placeholder implementation
    return {
      message: 'Excel export requires additional libraries. Please use JSON or CSV format.',
      data,
    };
  }

  // Safety Controls and Rollback
  async pauseExperiment(experimentId: string, reason?: string): Promise<void> {
    try {
      await this.updateExperiment(experimentId, { status: 'paused' });
      
      await this.createAlert({
        experimentId,
        alertType: 'experiment_completed',
        severity: 'info',
        title: 'Experiment Paused',
        message: reason || 'Experiment has been paused by system or user action',
      });
    } catch (error) {
      console.error('Failed to pause experiment:', error);
      throw new Error('Failed to pause experiment');
    }
  }

  async stopExperiment(experimentId: string, reason?: string): Promise<void> {
    try {
      const experiment = await this.getExperiment(experimentId);
      if (!experiment) {
        throw new Error('Experiment not found');
      }

      await this.updateExperiment(experimentId, { 
        status: 'stopped',
        endDate: new Date(),
      });

      await this.createAlert({
        experimentId,
        alertType: 'experiment_completed',
        severity: 'info',
        title: 'Experiment Stopped',
        message: reason || 'Experiment has been stopped',
      });
    } catch (error) {
      console.error('Failed to stop experiment:', error);
      throw new Error('Failed to stop experiment');
    }
  }

  async rollbackExperiment(experimentId: string, rollbackToStatus: 'draft' | 'paused'): Promise<void> {
    try {
      const experiment = await this.getExperiment(experimentId);
      if (!experiment) {
        throw new Error('Experiment not found');
      }

      // Validate rollback
      if (rollbackToStatus === 'draft' && experiment.status !== 'paused') {
        throw new Error('Can only rollback from paused to draft');
      }

      await this.updateExperiment(experimentId, { 
        status: rollbackToStatus,
        endDate: rollbackToStatus === 'draft' ? null : experiment.endDate,
      });

      await this.createAlert({
        experimentId,
        alertType: 'experiment_completed',
        severity: 'info',
        title: 'Experiment Rollback',
        message: `Experiment has been rolled back to ${rollbackToStatus} status`,
      });
    } catch (error) {
      console.error('Failed to rollback experiment:', error);
      throw new Error('Failed to rollback experiment');
    }
  }

  // Cleanup and maintenance
  async cleanupExpiredData(olderThanDays: number = 90): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

      // Clean up old metrics for completed experiments
      await this.db.execute(
        `DELETE em FROM experiment_metrics em
         INNER JOIN experiments e ON em.experiment_id = e.id
         WHERE e.status IN ('completed', 'stopped') 
         AND em.recorded_at < ?`,
        [cutoffDate]
      );

      // Clean up old sessions
      await this.db.execute(
        `DELETE es FROM experiment_sessions es
         INNER JOIN experiments e ON es.experiment_id = e.id
         WHERE e.status IN ('completed', 'stopped') 
         AND es.assigned_at < ?`,
        [cutoffDate]
      );

      console.log(`Cleaned up experiment data older than ${olderThanDays} days`);
    } catch (error) {
      console.error('Failed to cleanup expired data:', error);
      throw new Error('Failed to cleanup expired data');
    }
  }
}

export default ABTestingService;