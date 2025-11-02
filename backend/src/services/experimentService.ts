import { Pool, QueryResult } from 'pg';
import Redis from 'redis';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

// Statistical analysis interfaces
interface StatisticalResult {
  testType: string;
  pValue: number;
  zScore?: number;
  tStatistic?: number;
  effectSize?: number;
  confidenceInterval?: { lower: number; upper: number };
  isSignificant: boolean;
  confidenceLevel: number;
}

interface ExperimentData {
  id?: string;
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
  trafficDistribution: Array<{ variantId: string; percentage: number }>;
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
}

interface VariantData {
  id?: string;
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
}

interface MetricData {
  experimentId: string;
  variantId: string;
  sessionId: string;
  userId?: string;
  metricName: string;
  metricType: 'conversion' | 'revenue' | 'engagement' | 'performance';
  value: number;
  normalizedValue?: number;
  properties?: Record<string, any>;
}

export class ExperimentService {
  private db: Pool;
  private redis: Redis.RedisClient;
  private banditCache: Map<string, any> = new Map();

  constructor() {
    this.db = new Pool({
      connectionString: process.env.DATABASE_URL || process.env.PG_CONNECTION_STRING,
    });

    this.redis = Redis.createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    });

    this.initializeRedis();
    this.initializePeriodicTasks();
  }

  private async initializeRedis(): Promise<void> {
    try {
      await this.redis.connect();
      logger.info('Redis connected successfully for experiment service');
    } catch (error) {
      logger.error('Failed to connect to Redis:', error);
    }
  }

  // Experiment Management
  async createExperiment(experimentData: ExperimentData): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const experimentId = uuidv4();
      
      // Validate traffic distribution
      const totalTraffic = experimentData.trafficDistribution.reduce((sum, v) => sum + v.percentage, 0);
      if (Math.abs(totalTraffic - 100) > 0.01) {
        throw new Error('Traffic distribution must total 100%');
      }

      // Create experiment
      const query = `
        INSERT INTO experiments (
          id, team_id, project_id, name, description, hypothesis, 
          experiment_type, status, allocation_strategy, traffic_distribution,
          significance_level, minimum_sample_size, statistical_power,
          start_date, end_date, max_duration_days, bandit_config,
          targeting_rules, exclusion_rules, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
        RETURNING *;
      `;

      const values = [
        experimentId,
        experimentData.teamId,
        experimentData.projectId,
        experimentData.name,
        experimentData.description,
        experimentData.hypothesis,
        experimentData.experimentType,
        experimentData.status,
        JSON.stringify(experimentData.allocationStrategy),
        JSON.stringify(experimentData.trafficDistribution),
        experimentData.significanceLevel,
        experimentData.minimumSampleSize,
        experimentData.statisticalPower,
        experimentData.startDate,
        experimentData.endDate,
        experimentData.maxDurationDays,
        JSON.stringify(experimentData.banditConfig || {}),
        JSON.stringify(experimentData.targetingRules || {}),
        JSON.stringify(experimentData.exclusionRules || []),
        experimentData.createdBy,
      ];

      const result = await this.db.query(query, values);
      
      // Cache experiment for quick access
      await this.redis.setex(`experiment:${experimentId}`, 3600, JSON.stringify(result.rows[0]));

      logger.info(`Experiment created: ${experimentId}`);
      return { success: true, data: result.rows[0] };

    } catch (error) {
      logger.error('Failed to create experiment:', error);
      return { success: false, error: error.message };
    }
  }

  async getExperiment(experimentId: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      // Check cache first
      const cached = await this.redis.get(`experiment:${experimentId}`);
      if (cached) {
        return { success: true, data: JSON.parse(cached) };
      }

      const query = 'SELECT * FROM experiments WHERE id = $1';
      const result = await this.db.query(query, [experimentId]);

      if (result.rows.length === 0) {
        throw new Error('Experiment not found');
      }

      // Cache the result
      await this.redis.setex(`experiment:${experimentId}`, 3600, JSON.stringify(result.rows[0]));

      return { success: true, data: result.rows[0] };
    } catch (error) {
      logger.error('Failed to get experiment:', error);
      return { success: false, error: error.message };
    }
  }

  async updateExperiment(experimentId: string, updates: Partial<ExperimentData>): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const setClause = [];
      const values = [];
      let paramCount = 1;

      for (const [key, value] of Object.entries(updates)) {
        if (value !== undefined) {
          setClause.push(`${key} = $${paramCount}`);
          values.push(key.includes('.') || typeof value === 'object' ? JSON.stringify(value) : value);
          paramCount++;
        }
      }

      if (setClause.length === 0) {
        throw new Error('No valid updates provided');
      }

      values.push(experimentId);
      const query = `UPDATE experiments SET ${setClause.join(', ')}, updated_at = NOW() WHERE id = $${paramCount} RETURNING *;`;
      
      const result = await this.db.query(query, values);

      // Update cache
      await this.redis.setex(`experiment:${experimentId}`, 3600, JSON.stringify(result.rows[0]));

      logger.info(`Experiment updated: ${experimentId}`);
      return { success: true, data: result.rows[0] };
    } catch (error) {
      logger.error('Failed to update experiment:', error);
      return { success: false, error: error.message };
    }
  }

  // Variant Management
  async createVariant(variantData: VariantData): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const variantId = uuidv4();

      const query = `
        INSERT INTO variants (
          id, experiment_id, name, display_name, description, variant_type,
          model_config, model_id, feature_flags, traffic_allocation,
          is_active, is_control
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *;
      `;

      const values = [
        variantId,
        variantData.experimentId,
        variantData.name,
        variantData.displayName,
        variantData.description,
        variantData.variantType,
        JSON.stringify(variantData.modelConfig),
        variantData.modelId,
        JSON.stringify(variantData.featureFlags || {}),
        variantData.trafficAllocation,
        variantData.isActive,
        variantData.isControl,
      ];

      const result = await this.db.query(query, values);

      logger.info(`Variant created: ${variantId} for experiment: ${variantData.experimentId}`);
      return { success: true, data: result.rows[0] };
    } catch (error) {
      logger.error('Failed to create variant:', error);
      return { success: false, error: error.message };
    }
  }

  // Traffic Splitting and Model Routing
  async assignUserToVariant(experimentId: string, userId: string, sessionId: string, deviceId?: string, ipAddress?: string, userAgent?: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      // Check if user already assigned
      const existingSession = await this.db.query(
        'SELECT * FROM experiment_sessions WHERE experiment_id = $1 AND session_id = $2',
        [experimentId, sessionId]
      );

      if (existingSession.rows.length > 0) {
        return { success: true, data: existingSession.rows[0] };
      }

      // Get experiment and variants
      const experimentResult = await this.getExperiment(experimentId);
      if (!experimentResult.success || !experimentResult.data) {
        throw new Error('Experiment not found');
      }

      const experiment = experimentResult.data;
      if (experiment.status !== 'running') {
        throw new Error('Experiment is not running');
      }

      // Get active variants
      const variantsResult = await this.db.query(
        'SELECT * FROM variants WHERE experiment_id = $1 AND is_active = true ORDER BY traffic_allocation DESC',
        [experimentId]
      );

      if (variantsResult.rows.length === 0) {
        throw new Error('No active variants found for experiment');
      }

      // Assign variant based on allocation strategy
      const variant = await this.selectVariant(experiment, variantsResult.rows, userId);

      // Create session record
      const sessionId_db = uuidv4();
      const sessionResult = await this.db.query(`
        INSERT INTO experiment_sessions (
          id, experiment_id, user_id, session_id, device_id, 
          ip_address, user_agent, variant_id, properties
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *;
      `, [sessionId_db, experimentId, userId, sessionId, deviceId, ipAddress, userAgent, variant.id, JSON.stringify({})]);

      // Record assignment event
      await this.recordEvent(experimentId, variant.id, sessionId_db, 'assignment', 'variant_assigned', { variantId: variant.id });

      logger.info(`User ${userId} assigned to variant ${variant.id} in experiment ${experimentId}`);
      return { success: true, data: { ...sessionResult.rows[0], variant } };

    } catch (error) {
      logger.error('Failed to assign user to variant:', error);
      return { success: false, error: error.message };
    }
  }

  private async selectVariant(experiment: any, variants: any[], userId: string): Promise<any> {
    const allocationStrategy = JSON.parse(experiment.allocation_strategy);
    const strategy = allocationStrategy.type;

    switch (strategy) {
      case 'equal':
        return this.equalAllocation(variants);
      
      case 'weighted':
        return this.weightedAllocation(variants, allocationStrategy.config);
      
      case 'adaptive':
      case 'thompson':
        return await this.thompsonSampling(experiment.id, variants);
      
      case 'epsilon_greedy':
        return await this.epsilonGreedy(experiment.id, variants, allocationStrategy.config?.epsilon || 0.1);
      
      default:
        return this.equalAllocation(variants);
    }
  }

  private equalAllocation(variants: any[]): any {
    // Simple round-robin based on hash of userId
    const hash = this.simpleHash(variants[0].experiment_id + Date.now());
    return variants[hash % variants.length];
  }

  private weightedAllocation(variants: any[], config: any): any {
    const weights = variants.map(v => v.traffic_allocation);
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    
    const random = Math.random() * totalWeight;
    let currentWeight = 0;
    
    for (const variant of variants) {
      currentWeight += variant.traffic_allocation;
      if (random <= currentWeight) {
        return variant;
      }
    }
    
    return variants[0]; // Fallback
  }

  private async thompsonSampling(experimentId: string, variants: any[]): Promise<any> {
    // Multi-armed bandit Thompson Sampling implementation
    const cacheKey = `bandit:${experimentId}`;
    let banditData = this.banditCache.get(cacheKey);

    if (!banditData) {
      // Initialize bandit data from database
      const metrics = await this.getVariantMetrics(experimentId);
      banditData = this.initializeBanditData(variants, metrics);
      this.banditCache.set(cacheKey, banditData);
    }

    // Thompson Sampling: sample from posterior distributions
    const samples = variants.map(variant => {
      const alpha = banditData[variant.id].successes + 1;
      const beta = banditData[variant.id].failures + 1;
      const sample = this.betaSample(alpha, beta);
      return { variant, sample };
    });

    // Return variant with highest sample
    samples.sort((a, b) => b.sample - a.sample);
    return samples[0].variant;
  }

  private async epsilonGreedy(experimentId: string, variants: any[], epsilon: number): Promise<any> {
    // Epsilon-greedy: explore with probability epsilon, exploit with probability 1-epsilon
    if (Math.random() < epsilon) {
      // Explore: random variant
      return variants[Math.floor(Math.random() * variants.length)];
    } else {
      // Exploit: best performing variant
      const metrics = await this.getVariantMetrics(experimentId);
      const bestVariant = variants.reduce((best, current) => {
        const currentPerformance = metrics[current.id]?.conversionRate || 0;
        const bestPerformance = metrics[best.id]?.conversionRate || 0;
        return currentPerformance > bestPerformance ? current : best;
      });
      return bestVariant;
    }
  }

  private async getVariantMetrics(experimentId: string): Promise<Record<string, any>> {
    const query = `
      SELECT 
        v.id as variant_id,
        v.name,
        COUNT(s.id) as total_sessions,
        COUNT(CASE WHEN m.metric_name = 'conversion' THEN 1 END) as conversions,
        AVG(CASE WHEN m.metric_type = 'performance' THEN m.value END) as avg_performance
      FROM variants v
      LEFT JOIN experiment_sessions s ON v.id = s.variant_id
      LEFT JOIN experiment_metrics m ON s.id = m.session_id
      WHERE v.experiment_id = $1
      GROUP BY v.id, v.name
    `;

    const result = await this.db.query(query, [experimentId]);
    const metrics: Record<string, any> = {};

    result.rows.forEach(row => {
      metrics[row.variant_id] = {
        conversionRate: row.total_sessions > 0 ? row.conversions / row.total_sessions : 0,
        avgPerformance: row.avg_performance || 0,
        totalSessions: row.total_sessions,
        conversions: row.conversions,
      };
    });

    return metrics;
  }

  private initializeBanditData(variants: any[], metrics: Record<string, any>): Record<string, any> {
    const data: Record<string, any> = {};
    
    variants.forEach(variant => {
      const variantMetrics = metrics[variant.id] || { conversionRate: 0 };
      const conversions = Math.round(variantMetrics.totalSessions * variantMetrics.conversionRate);
      const failures = variantMetrics.totalSessions - conversions;
      
      data[variant.id] = {
        successes: conversions,
        failures: failures,
        totalPulls: variantMetrics.totalSessions,
      };
    });
    
    return data;
  }

  private betaSample(alpha: number, beta: number): number {
    // Simple beta distribution sampling using rejection method
    // For production, consider using a more robust method or library
    const u1 = Math.random();
    const u2 = Math.random();
    
    // Box-Muller transform for beta distribution approximation
    const normal = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const beta_sample = alpha / (alpha + beta) + normal * Math.sqrt(alpha * beta / Math.pow(alpha + beta, 2));
    
    return Math.max(0, Math.min(1, beta_sample));
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  // Metric Collection and Analysis
  async recordMetric(metricData: MetricData): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const metricId = uuidv4();
      const normalizedValue = this.normalizeMetric(metricData);

      const query = `
        INSERT INTO experiment_metrics (
          id, experiment_id, variant_id, session_id, user_id,
          metric_name, metric_type, value, normalized_value, properties
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *;
      `;

      const values = [
        metricId,
        metricData.experimentId,
        metricData.variantId,
        metricData.sessionId,
        metricData.userId,
        metricData.metricName,
        metricData.metricType,
        metricData.value,
        normalizedValue,
        JSON.stringify(metricData.properties || {}),
      ];

      const result = await this.db.query(query, values);

      // Record metric event
      await this.recordEvent(metricData.experimentId, metricData.variantId, metricData.sessionId, 'metric_event', metricData.metricName, {
        value: metricData.value,
        metricType: metricData.metricType,
      });

      // Check for significance if it's a key metric
      if (metricData.metricType === 'conversion' && metricData.metricName === 'conversion') {
        await this.checkForSignificance(metricData.experimentId);
      }

      return { success: true, data: result.rows[0] };
    } catch (error) {
      logger.error('Failed to record metric:', error);
      return { success: false, error: error.message };
    }
  }

  private normalizeMetric(metricData: MetricData): number | null {
    // Normalize metric value based on type
    switch (metricData.metricType) {
      case 'conversion':
        return metricData.value; // Already 0 or 1
      case 'revenue':
        // Log transform for revenue data
        return Math.log(metricData.value + 1);
      case 'engagement':
        // Scale engagement metrics to 0-1 range
        return Math.min(1, metricData.value / 100);
      case 'performance':
        // For performance metrics (lower is better), invert and normalize
        return 1 / (metricData.value + 1);
      default:
        return metricData.value;
    }
  }

  private async recordEvent(experimentId: string, variantId: string, sessionId: string, eventType: string, eventName: string, properties: Record<string, any>): Promise<void> {
    try {
      const eventId = uuidv4();
      await this.db.query(`
        INSERT INTO experiment_events (
          id, experiment_id, variant_id, session_id, event_type, event_name, properties
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [eventId, experimentId, variantId, sessionId, eventType, eventName, JSON.stringify(properties)]);
    } catch (error) {
      logger.error('Failed to record event:', error);
    }
  }

  // Statistical Analysis
  async checkForSignificance(experimentId: string): Promise<void> {
    try {
      // Get experiment data
      const experimentResult = await this.getExperiment(experimentId);
      if (!experimentResult.success) return;

      const experiment = experimentResult.data;

      // Get variants
      const variantsResult = await this.db.query('SELECT * FROM variants WHERE experiment_id = $1 AND is_active = true', [experimentId]);
      const variants = variantsResult.rows;

      if (variants.length < 2) return;

      // Get control and treatment variants
      const controlVariant = variants.find(v => v.is_control) || variants[0];
      const treatmentVariants = variants.filter(v => v.id !== controlVariant.id);

      // Check each treatment variant against control
      for (const treatmentVariant of treatmentVariants) {
        const analysisResult = await this.performStatisticalAnalysis(experimentId, controlVariant.id, treatmentVariant.id);
        
        if (analysisResult.success && analysisResult.data) {
          // Store statistical analysis result
          await this.storeStatisticalAnalysis(experimentId, controlVariant.id, treatmentVariant.id, analysisResult.data);
          
          // Create alert if significant
          if (analysisResult.data.isSignificant) {
            await this.createAlert(experimentId, 'significance_reached', 'info', 'Statistical Significance Achieved', 
              `Variants ${controlVariant.name} vs ${treatmentVariant.name} show statistically significant difference`, 
              'conversion', analysisResult.data);
          }
        }
      }
    } catch (error) {
      logger.error('Failed to check for significance:', error);
    }
  }

  private async performStatisticalAnalysis(experimentId: string, controlVariantId: string, treatmentVariantId: string): Promise<{ success: boolean; data?: StatisticalResult; error?: string }> {
    try {
      // Get metric data for both variants
      const controlMetrics = await this.getVariantMetricData(experimentId, controlVariantId, 'conversion');
      const treatmentMetrics = await this.getVariantMetricData(experimentId, treatmentVariantId, 'conversion');

      if (controlMetrics.length === 0 || treatmentMetrics.length === 0) {
        return { success: false, error: 'Insufficient data for analysis' };
      }

      // Perform appropriate statistical test based on data distribution
      const result = this.selectAndPerformTest(controlMetrics, treatmentMetrics);

      return { success: true, data: result };
    } catch (error) {
      logger.error('Statistical analysis failed:', error);
      return { success: false, error: error.message };
    }
  }

  private async getVariantMetricData(experimentId: string, variantId: string, metricName: string): Promise<number[]> {
    const query = `
      SELECT m.value 
      FROM experiment_metrics m
      JOIN experiment_sessions s ON m.session_id = s.id
      WHERE s.experiment_id = $1 
      AND s.variant_id = $2 
      AND m.metric_name = $3
    `;

    const result = await this.db.query(query, [experimentId, variantId, metricName]);
    return result.rows.map(row => row.value);
  }

  private selectAndPerformTest(controlData: number[], treatmentData: number[]): StatisticalResult {
    // Determine appropriate test based on data characteristics
    const isBinary = controlData.every(val => val === 0 || val === 1) && treatmentData.every(val => val === 0 || val === 1);
    
    if (isBinary) {
      return this.chiSquareTest(controlData, treatmentData);
    } else {
      return this.mannWhitneyUTest(controlData, treatmentData);
    }
  }

  private chiSquareTest(controlData: number[], treatmentData: number[]): StatisticalResult {
    const n1 = controlData.length;
    const n2 = treatmentData.length;
    const successes1 = controlData.reduce((sum, val) => sum + val, 0);
    const successes2 = treatmentData.reduce((sum, val) => sum + val, 0);
    const failures1 = n1 - successes1;
    const failures2 = n2 - successes2;

    const contingencyTable = [
      [successes1, failures1],
      [successes2, failures2]
    ];

    const chiSquare = this.calculateChiSquare(contingencyTable);
    const pValue = 1 - this.chiSquareCDF(chiSquare, 1);
    const effectSize = Math.sqrt(chiSquare / (n1 + n2));

    return {
      testType: 'chi_square',
      pValue,
      effectSize,
      isSignificant: pValue < 0.05,
      confidenceLevel: 0.95,
    };
  }

  private mannWhitneyUTest(controlData: number[], treatmentData: number[]): StatisticalResult {
    const uStatistic = this.calculateMannWhitneyU(controlData, treatmentData);
    const n1 = controlData.length;
    const n2 = treatmentData.length;
    
    // Normal approximation for large samples
    const meanU = n1 * n2 / 2;
    const stdU = Math.sqrt(n1 * n2 * (n1 + n2 + 1) / 12);
    const zScore = (uStatistic - meanU) / stdU;
    
    const pValue = 2 * (1 - this.normalCDF(Math.abs(zScore)));
    const effectSize = Math.abs(zScore) / Math.sqrt(n1 + n2);

    return {
      testType: 'mann_whitney_u',
      pValue,
      zScore,
      effectSize,
      isSignificant: pValue < 0.05,
      confidenceLevel: 0.95,
    };
  }

  private tTest(controlData: number[], treatmentData: number[]): StatisticalResult {
    const n1 = controlData.length;
    const n2 = treatmentData.length;
    const mean1 = controlData.reduce((sum, val) => sum + val, 0) / n1;
    const mean2 = treatmentData.reduce((sum, val) => sum + val, 0) / n2;
    
    const var1 = controlData.reduce((sum, val) => sum + Math.pow(val - mean1, 2), 0) / (n1 - 1);
    const var2 = treatmentData.reduce((sum, val) => sum + Math.pow(val - mean2, 2), 0) / (n2 - 1);
    
    const pooledSE = Math.sqrt(var1 / n1 + var2 / n2);
    const tStatistic = (mean2 - mean1) / pooledSE;
    const degreesOfFreedom = n1 + n2 - 2;
    
    const pValue = 2 * (1 - this.tCDF(Math.abs(tStatistic), degreesOfFreedom));
    const effectSize = (mean2 - mean1) / Math.sqrt((var1 + var2) / 2);

    return {
      testType: 't_test',
      pValue,
      tStatistic,
      effectSize,
      isSignificant: pValue < 0.05,
      confidenceLevel: 0.95,
    };
  }

  // Statistical helper methods
  private calculateChiSquare(contingencyTable: number[][]): number {
    const [row1, row2] = contingencyTable;
    const total1 = row1[0] + row1[1];
    const total2 = row2[0] + row2[1];
    const totalSuccesses = row1[0] + row2[0];
    const totalFailures = row1[1] + row2[1];
    const total = total1 + total2;

    const expected = [
      [totalSuccesses * total1 / total, totalFailures * total1 / total],
      [totalSuccesses * total2 / total, totalFailures * total2 / total]
    ];

    let chiSquare = 0;
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const observed = contingencyTable[i][j];
        const expectedValue = expected[i][j];
        chiSquare += Math.pow(observed - expectedValue, 2) / expectedValue;
      }
    }

    return chiSquare;
  }

  private calculateMannWhitneyU(controlData: number[], treatmentData: number[]): number {
    const combined = [...controlData, ...treatmentData].map((value, index) => ({
      value,
      group: index < controlData.length ? 'control' : 'treatment'
    }));

    combined.sort((a, b) => a.value - b.value);

    let ranks = 0;
    for (let i = 0; i < combined.length; i++) {
      let rank = i + 1;
      let j = i;
      
      // Handle ties
      while (j < combined.length - 1 && combined[j].value === combined[j + 1].value) {
        j++;
      }
      
      if (j > i) {
        const avgRank = (i + j + 2) / 2;
        for (let k = i; k <= j; k++) {
          combined[k].rank = avgRank;
        }
        i = j;
      } else {
        combined[i].rank = rank;
      }
    }

    const treatmentRanks = combined
      .filter(item => item.group === 'treatment')
      .reduce((sum, item) => sum + item.rank, 0);

    return treatmentRanks - (controlData.length * treatmentData.length + controlData.length) / 2;
  }

  // Distribution functions (simplified approximations)
  private normalCDF(x: number): number {
    return 0.5 * (1 + this.erf(x / Math.sqrt(2)));
  }

  private tCDF(t: number, df: number): number {
    // Simplified t-distribution CDF
    const x = t / Math.sqrt(df);
    return 0.5 + x * (1 - Math.exp(-2 * x * x)) / (2 * Math.sqrt(Math.PI));
  }

  private chiSquareCDF(x: number, df: number): number {
    // Simplified chi-square CDF
    return 1 - Math.exp(-x / 2);
  }

  private erf(x: number): number {
    // Approximation of error function
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);

    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

    return sign * y;
  }

  private async storeStatisticalAnalysis(experimentId: string, controlVariantId: string, treatmentVariantId: string, analysis: StatisticalResult): Promise<void> {
    try {
      const analysisId = uuidv4();
      await this.db.query(`
        INSERT INTO statistical_analysis (
          id, experiment_id, metric_name, control_variant_id, treatment_variant_id,
          test_type, p_value, z_score, t_statistic, effect_size, confidence_interval,
          control_sample_size, treatment_sample_size, is_significant, confidence_level
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      `, [
        analysisId, experimentId, 'conversion', controlVariantId, treatmentVariantId,
        analysis.testType, analysis.pValue, analysis.zScore, analysis.tStatistic,
        analysis.effectSize, JSON.stringify(analysis.confidenceInterval || {}),
        0, 0, analysis.isSignificant, analysis.confidenceLevel
      ]);
    } catch (error) {
      logger.error('Failed to store statistical analysis:', error);
    }
  }

  // Automated Experiment Management
  private async initializePeriodicTasks(): Promise<void> {
    // Check experiment completion every 5 minutes
    setInterval(async () => {
      try {
        await this.checkExperimentCompletion();
      } catch (error) {
        logger.error('Error in periodic experiment completion check:', error);
      }
    }, 5 * 60 * 1000);

    // Update bandit data every minute
    setInterval(async () => {
      try {
        await this.updateBanditData();
      } catch (error) {
        logger.error('Error updating bandit data:', error);
      }
    }, 60 * 1000);
  }

  private async checkExperimentCompletion(): Promise<void> {
    try {
      const runningExperiments = await this.db.query(`
        SELECT * FROM experiments WHERE status = 'running'
      `);

      for (const experiment of runningExperiments.rows) {
        const completionStatus = await this.db.query('SELECT check_experiment_completion($1)', [experiment.id]);
        const status = completionStatus.rows[0].check_experiment_completion;

        if (status.ready_for_completion) {
          await this.completeExperiment(experiment.id, status);
        }
      }
    } catch (error) {
      logger.error('Failed to check experiment completion:', error);
    }
  }

  private async completeExperiment(experimentId: string, completionStatus: any): Promise<void> {
    try {
      // Update experiment status
      await this.db.query('UPDATE experiments SET status = $1, end_date = NOW() WHERE id = $2', ['completed', experimentId]);

      // Determine winner based on significance
      const significanceResult = await this.db.query(`
        SELECT * FROM statistical_analysis 
        WHERE experiment_id = $1 AND is_significant = true 
        ORDER BY p_value ASC LIMIT 1
      `, [experimentId]);

      if (significanceResult.rows.length > 0) {
        const analysis = significanceResult.rows[0];
        const winnerVariantId = analysis.treatment_variant_id;

        // Update winner variant
        await this.db.query('UPDATE variants SET variant_type = $1 WHERE id = $2', ['winner', winnerVariantId]);

        // Update loser variants
        await this.db.query(`
          UPDATE variants SET variant_type = $1 
          WHERE experiment_id = $2 AND id != $3
        `, ['loser', experimentId, winnerVariantId]);

        await this.createAlert(experimentId, 'experiment_completed', 'info', 'Experiment Completed', 
          'Statistical significance achieved and winner determined', null, { winner: winnerVariantId });
      } else {
        await this.createAlert(experimentId, 'experiment_completed', 'warning', 'Experiment Completed', 
          'No statistically significant winner found', null, completionStatus);
      }

      logger.info(`Experiment completed: ${experimentId}`);
    } catch (error) {
      logger.error('Failed to complete experiment:', error);
    }
  }

  private async updateBanditData(): Promise<void> {
    try {
      for (const [cacheKey, banditData] of this.banditCache.entries()) {
        const experimentId = cacheKey.replace('bandit:', '');
        
        // Get fresh metrics
        const variantsResult = await this.db.query('SELECT * FROM variants WHERE experiment_id = $1', [experimentId]);
        const metrics = await this.getVariantMetrics(experimentId);
        
        // Update bandit data
        const updatedData = this.initializeBanditData(variantsResult.rows, metrics);
        this.banditCache.set(cacheKey, updatedData);
      }
    } catch (error) {
      logger.error('Failed to update bandit data:', error);
    }
  }

  // Alerting and Monitoring
  private async createAlert(experimentId: string, alertType: string, severity: string, title: string, message: string, metricName?: string, alertData?: any): Promise<void> {
    try {
      const alertId = uuidv4();
      await this.db.query(`
        INSERT INTO experiment_alerts (
          id, experiment_id, alert_type, severity, title, message, metric_name, alert_data
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [alertId, experimentId, alertType, severity, title, message, metricName, JSON.stringify(alertData || {})]);
    } catch (error) {
      logger.error('Failed to create alert:', error);
    }
  }

  // Real-time Monitoring
  async getRealTimeMetrics(experimentId: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const query = `
        SELECT 
          v.id as variant_id,
          v.name as variant_name,
          COUNT(DISTINCT s.session_id) as total_sessions,
          COUNT(DISTINCT s.user_id) as total_users,
          COUNT(CASE WHEN m.metric_name = 'conversion' AND m.value = 1 THEN 1 END) as conversions,
          AVG(CASE WHEN m.metric_type = 'performance' THEN m.value END) as avg_performance,
          COUNT(CASE WHEN m.metric_name = 'conversion' THEN 1 END) as total_conversion_attempts,
          COUNT(CASE WHEN m.metric_type = 'engagement' THEN 1 END) as engagement_events,
          AVG(CASE WHEN m.metric_type = 'engagement' THEN m.value END) as avg_engagement
        FROM variants v
        LEFT JOIN experiment_sessions s ON v.id = s.variant_id
        LEFT JOIN experiment_metrics m ON s.id = m.session_id
        WHERE v.experiment_id = $1
        GROUP BY v.id, v.name
        ORDER BY v.created_at
      `;

      const result = await this.db.query(query, [experimentId]);
      
      const metrics = result.rows.map(row => ({
        variantId: row.variant_id,
        variantName: row.variant_name,
        totalSessions: parseInt(row.total_sessions),
        totalUsers: parseInt(row.total_users),
        conversions: parseInt(row.conversions),
        conversionRate: row.total_conversion_attempts > 0 ? parseInt(row.conversions) / parseInt(row.total_conversion_attempts) : 0,
        avgPerformance: parseFloat(row.avg_performance) || 0,
        engagementEvents: parseInt(row.engagement_events),
        avgEngagement: parseFloat(row.avg_engagement) || 0,
      }));

      return { success: true, data: { experimentId, variants: metrics } };
    } catch (error) {
      logger.error('Failed to get real-time metrics:', error);
      return { success: false, error: error.message };
    }
  }

  async getExperimentSummary(experimentId: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const query = `
        SELECT 
          e.*,
          v.id as control_variant_id,
          v.name as control_variant_name,
          COUNT(DISTINCT s.session_id) as total_sessions,
          COUNT(DISTINCT s.user_id) as total_users
        FROM experiments e
        LEFT JOIN variants v ON e.id = v.experiment_id AND v.is_control = true
        LEFT JOIN experiment_sessions s ON e.id = s.experiment_id
        WHERE e.id = $1
        GROUP BY e.id, v.id, v.name
      `;

      const result = await this.db.query(query, [experimentId]);
      
      if (result.rows.length === 0) {
        throw new Error('Experiment not found');
      }

      return { success: true, data: result.rows[0] };
    } catch (error) {
      logger.error('Failed to get experiment summary:', error);
      return { success: false, error: error.message };
    }
  }

  async getAllExperiments(teamId: string, projectId?: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      let query = `
        SELECT 
          e.*,
          COUNT(DISTINCT s.session_id) as total_sessions,
          COUNT(DISTINCT s.user_id) as total_users,
          COUNT(DISTINCT v.id) as variant_count
        FROM experiments e
        LEFT JOIN variants v ON e.id = v.experiment_id
        LEFT JOIN experiment_sessions s ON e.id = s.experiment_id
        WHERE e.team_id = $1
      `;

      const values = [teamId];
      
      if (projectId) {
        query += ' AND e.project_id = $2';
        values.push(projectId);
      }

      query += ' GROUP BY e.id ORDER BY e.created_at DESC';

      const result = await this.db.query(query, values);

      return { success: true, data: result.rows };
    } catch (error) {
      logger.error('Failed to get experiments:', error);
      return { success: false, error: error.message };
    }
  }

  // Experiment Insights
  async generateInsights(experimentId: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const insights = [];

      // Get experiment data
      const experimentResult = await this.getExperiment(experimentId);
      if (!experimentResult.success) {
        throw new Error('Experiment not found');
      }

      const experiment = experimentResult.data;
      const metricsResult = await this.getRealTimeMetrics(experimentId);
      
      if (metricsResult.success && metricsResult.data) {
        const metrics = metricsResult.data.variants;

        // Performance insight
        const performanceInsight = this.analyzePerformance(metrics);
        if (performanceInsight) {
          insights.push(performanceInsight);
        }

        // Sample size insight
        const sampleSizeInsight = this.analyzeSampleSize(experiment, metrics);
        if (sampleSizeInsight) {
          insights.push(sampleSizeInsight);
        }

        // Traffic distribution insight
        const trafficInsight = this.analyzeTrafficDistribution(experiment, metrics);
        if (trafficInsight) {
          insights.push(trafficInsight);
        }
      }

      return { success: true, data: insights };
    } catch (error) {
      logger.error('Failed to generate insights:', error);
      return { success: false, error: error.message };
    }
  }

  private analyzePerformance(metrics: any[]): any | null {
    if (metrics.length < 2) return null;

    const controlVariant = metrics.find(m => m.variantName.toLowerCase().includes('control'));
    const treatmentVariants = metrics.filter(m => !m.variantName.toLowerCase().includes('control'));

    if (!controlVariant || treatmentVariants.length === 0) return null;

    const bestTreatment = treatmentVariants.reduce((best, current) => 
      current.conversionRate > best.conversionRate ? current : best
    );

    const improvement = ((bestTreatment.conversionRate - controlVariant.conversionRate) / controlVariant.conversionRate) * 100;

    if (Math.abs(improvement) < 5) {
      return null; // Not significant enough for an insight
    }

    return {
      type: 'performance',
      title: `Performance Analysis`,
      description: `${bestTreatment.variantName} shows ${improvement > 0 ? '+' : ''}${improvement.toFixed(1)}% improvement over control`,
      priority: Math.abs(improvement) > 20 ? 1 : 2,
      recommendation: improvement > 0 ? 
        'Consider declaring this variant as winner' : 
        'Monitor for longer duration or adjust variant configuration',
      supportingData: {
        controlConversionRate: controlVariant.conversionRate,
        treatmentConversionRate: bestTreatment.conversionRate,
        improvement: improvement
      }
    };
  }

  private analyzeSampleSize(experiment: any, metrics: any[]): any | null {
    const totalUsers = Math.max(...metrics.map(m => m.totalUsers));
    const requiredUsers = experiment.minimum_sample_size;

    if (totalUsers >= requiredUsers) {
      return null; // Sample size requirement met
    }

    const remainingUsers = requiredUsers - totalUsers;
    const dailyTraffic = Math.floor(totalUsers / Math.max(1, this.getDaysSinceStart(experiment.created_at)));
    const estimatedDaysToCompletion = Math.ceil(remainingUsers / Math.max(1, dailyTraffic));

    return {
      type: 'operational',
      title: 'Sample Size Progress',
      description: `Need ${remainingUsers} more users to reach minimum sample size (${requiredUsers})`,
      priority: remainingUsers > requiredUsers * 0.5 ? 1 : 3,
      recommendation: estimatedDaysToCompletion > 7 ? 
        'Consider extending experiment duration or increasing traffic allocation' :
        'On track to reach required sample size soon',
      supportingData: {
        currentUsers: totalUsers,
        requiredUsers: requiredUsers,
        remainingUsers: remainingUsers,
        estimatedDaysToCompletion: estimatedDaysToCompletion
      }
    };
  }

  private analyzeTrafficDistribution(experiment: any, metrics: any[]): any | null {
    const totalSessions = metrics.reduce((sum, m) => sum + m.totalSessions, 0);
    if (totalSessions === 0) return null;

    const trafficDistribution = metrics.map(m => ({
      variant: m.variantName,
      actual: (m.totalSessions / totalSessions) * 100,
      expected: m.trafficAllocation || 0
    }));

    const imbalance = trafficDistribution.find(d => Math.abs(d.actual - d.expected) > 10);
    
    if (!imbalance) return null;

    return {
      type: 'operational',
      title: 'Traffic Distribution Analysis',
      description: `${imbalance.variant} receiving ${imbalance.actual.toFixed(1)}% traffic vs expected ${imbalance.expected}%`,
      priority: 2,
      recommendation: 'Monitor for assignment consistency and check targeting rules',
      supportingData: trafficDistribution
    };
  }

  private getDaysSinceStart(createdAt: string): number {
    const start = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  async disconnect(): Promise<void> {
    try {
      await this.db.end();
      await this.redis.quit();
      logger.info('Experiment service disconnected successfully');
    } catch (error) {
      logger.error('Error disconnecting experiment service:', error);
    }
  }
}