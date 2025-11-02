import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

/**
 * AI Model Marketplace Service
 * 
 * Comprehensive service for managing an AI model marketplace including:
 * - Model catalog management
 * - Search and filtering capabilities
 * - Rating and review system
 * - Usage tracking and billing
 * - Recommendation engine
 * - Performance metrics
 */

// Model types and categories
export const MODEL_TYPES = {
  TEXT_GENERATION: 'text-generation',
  IMAGE_GENERATION: 'image-generation',
  VIDEO_GENERATION: 'video-generation',
  CODE_GENERATION: 'code-generation',
  SPEECH_RECOGNITION: 'speech-recognition',
  SPEECH_SYNTHESIS: 'speech-synthesis',
  IMAGE_RECOGNITION: 'image-recognition',
  OBJECT_DETECTION: 'object-detection',
  CLASSIFICATION: 'classification',
  REGRESSION: 'regression',
  REINFORCEMENT_LEARNING: 'reinforcement-learning',
  EMBEDDING: 'embedding',
  TRANSLATION: 'translation',
  SUMMARIZATION: 'summarization',
  QUESTION_ANSWERING: 'question-answering'
} as const;

export const MODEL_CATEGORIES = {
  NLP: 'nlp',
  COMPUTER_VISION: 'computer-vision',
  AUDIO: 'audio',
  MULTIMODAL: 'multimodal',
  GENERATIVE: 'generative',
  ANALYTICS: 'analytics',
  AUTOMATION: 'automation',
  DEVELOPMENT: 'development'
} as const;

export const PROVIDERS = {
  OPENAI: 'openai',
  ANTHROPIC: 'anthropic',
  HUGGINGFACE: 'huggingface',
  GOOGLE: 'google',
  MICROSOFT: 'microsoft',
  AMAZON: 'amazon',
  META: 'meta',
  MISTRAL: 'mistral',
  COHERE: 'cohere',
  STABILITYAI: 'stabilityai',
  RUNWARE: 'runware',
  LEONARDO: 'leonardo',
  MIDJOURNEY: 'midjourney',
  REPLICATE: 'replicate'
} as const;

// Model interface
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  modelType: string;
  category: string;
  description: string;
  longDescription?: string;
  capabilities: string[];
  inputFormat: any;
  outputFormat: any;
  modelSize: string;
  contextWindow?: number;
  maxTokens?: number;
  languages: string[];
  license: string;
  releaseDate: Date;
  lastUpdated: Date;
  isActive: boolean;
  isVerified: boolean;
  providerVerified: boolean;
  openSource: boolean;
  customTuning: boolean;
  apiEndpoint: string;
  baseUrl: string;
  authType: string;
  rateLimits: any;
  environment: string;
  tags: string[];
  useCases: string[];
  compatibility: string[];
  hardware: string[];
  deployment: string[];
  documentation: string;
  examples: any[];
  isPublished: boolean;
  publishedAt?: Date;
  createdBy?: string;
  updatedBy?: string;
  status: string;
  priority: number;
  featured: boolean;
  trendingScore: number;
  monthlyDownloads: number;
  totalDownloads: number;
  revenue: number;
  pricing: ModelPricing;
  performance: ModelPerformance;
  versions: ModelVersion[];
  metadata: any;
}

// Model pricing interface
export interface ModelPricing {
  id: string;
  modelId: string;
  pricingType: 'free' | 'freemium' | 'paid';
  currency: string;
  inputCost: number;
  outputCost: number;
  cost: number;
  costUnit: 'per_request' | 'per_token' | 'per_minute' | 'per_month';
  subscriptionTiers: SubscriptionTier[];
  discountInfo: any;
  isActive: boolean;
  effectiveFrom: Date;
  effectiveTo?: Date;
}

// Subscription tier interface
export interface SubscriptionTier {
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  limits: any;
}

// Model performance interface
export interface ModelPerformance {
  id: string;
  modelId: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  responseTime: number;
  throughput: number;
  latency: number;
  successRate: number;
  availability: number;
  benchmarks: Benchmark[];
  customMetrics: any;
  testDate: Date;
  testedBy: string;
  environment: string;
}

// Benchmark interface
export interface Benchmark {
  name: string;
  score: number;
  rank?: number;
  category: string;
  url?: string;
  description: string;
}

// Model version interface
export interface ModelVersion {
  version: string;
  releaseDate: Date;
  changelog: string;
  performance: Partial<ModelPerformance>;
  isLatest: boolean;
  deprecated: boolean;
  supportedUntil?: Date;
}

// Review and rating interface
export interface ModelReview {
  id: string;
  modelId: string;
  userId: string;
  rating: number;
  title: string;
  content: string;
  pros: string[];
  cons: string[];
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: Date;
  helpful: number;
  notHelpful: number;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  response: string;
  responseBy?: string;
  responseAt?: Date;
}

// Usage tracking interface
export interface ModelUsage {
  id: string;
  modelId: string;
  userId: string;
  teamId?: string;
  projectId?: string;
  sessionId: string;
  requestId: string;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  duration: number;
  success: boolean;
  errorMessage?: string;
  metadata: any;
  createdAt: Date;
}

// Recommendation interface
export interface ModelRecommendation {
  id: string;
  userId: string;
  modelId: string;
  score: number;
  reason: string;
  category: string;
  confidence: number;
  feedback?: string;
  clicked: boolean;
  used: boolean;
  createdAt: Date;
}

export class ModelMarketplaceService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Create a new AI model in the marketplace
   */
  async createModel(modelData: Partial<AIModel>): Promise<AIModel> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const modelId = uuidv4();
      const now = new Date();
      
      const query = `
        INSERT INTO ai_model_marketplace_models (
          id, name, provider, model_type, category, description, long_description,
          capabilities, input_format, output_format, model_size, context_window,
          max_tokens, languages, license, release_date, last_updated, is_active,
          is_verified, provider_verified, open_source, custom_tuning, api_endpoint,
          base_url, auth_type, rate_limits, environment, tags, use_cases, compatibility,
          hardware, deployment, documentation, examples, is_published, published_at,
          created_by, updated_by, status, priority, featured, trending_score,
          monthly_downloads, total_downloads, revenue, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46)
        RETURNING *;
      `;
      
      const values = [
        modelId,
        modelData.name,
        modelData.provider,
        modelData.modelType,
        modelData.category,
        modelData.description,
        modelData.longDescription,
        JSON.stringify(modelData.capabilities || []),
        JSON.stringify(modelData.inputFormat),
        JSON.stringify(modelData.outputFormat),
        modelData.modelSize,
        modelData.contextWindow,
        modelData.maxTokens,
        JSON.stringify(modelData.languages || []),
        modelData.license,
        modelData.releaseDate || now,
        modelData.lastUpdated || now,
        modelData.isActive ?? true,
        modelData.isVerified ?? false,
        modelData.providerVerified ?? false,
        modelData.openSource ?? false,
        modelData.customTuning ?? false,
        modelData.apiEndpoint,
        modelData.baseUrl,
        modelData.authType,
        JSON.stringify(modelData.rateLimits || {}),
        modelData.environment || 'production',
        JSON.stringify(modelData.tags || []),
        JSON.stringify(modelData.useCases || []),
        JSON.stringify(modelData.compatibility || []),
        JSON.stringify(modelData.hardware || []),
        JSON.stringify(modelData.deployment || []),
        modelData.documentation,
        JSON.stringify(modelData.examples || []),
        modelData.isPublished ?? false,
        modelData.publishedAt,
        modelData.createdBy,
        modelData.updatedBy,
        modelData.status || 'active',
        modelData.priority || 0,
        modelData.featured ?? false,
        modelData.trendingScore || 0,
        0, // monthly_downloads
        0, // total_downloads
        0, // revenue
        JSON.stringify(modelData.metadata || {})
      ];
      
      const result = await client.query(query, values);
      
      // Create initial pricing
      if (modelData.pricing) {
        await this.createPricing(client, modelId, modelData.pricing);
      }
      
      // Create initial performance metrics
      if (modelData.performance) {
        await this.createPerformance(client, modelId, modelData.performance);
      }
      
      // Create initial version
      if (modelData.versions && modelData.versions.length > 0) {
        for (const version of modelData.versions) {
          await this.createVersion(client, modelId, version);
        }
      }
      
      await client.query('COMMIT');
      
      logger.info(`Created AI model: ${modelData.name} (${modelId})`);
      return this.mapDbResultToModel(result.rows[0]);
      
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error creating AI model:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get models with search and filtering capabilities
   */
  async getModels(options: {
    search?: string;
    category?: string;
    provider?: string;
    modelType?: string;
    license?: string;
    openSource?: boolean;
    free?: boolean;
    featured?: boolean;
    verified?: boolean;
    tags?: string[];
    minRating?: number;
    maxCost?: number;
    minPerformance?: number;
    limit?: number;
    offset?: number;
    sortBy?: 'name' | 'rating' | 'downloads' | 'recent' | 'price' | 'performance';
    sortOrder?: 'asc' | 'desc';
  } = {}): Promise<{ models: AIModel[], total: number, page: number, totalPages: number }> {
    const {
      search,
      category,
      provider,
      modelType,
      license,
      openSource,
      free,
      featured,
      verified,
      tags,
      minRating,
      maxCost,
      minPerformance,
      limit = 20,
      offset = 0,
      sortBy = 'name',
      sortOrder = 'asc'
    } = options;

    let query = `
      SELECT 
        m.*,
        AVG(r.rating) as avg_rating,
        COUNT(r.id) as review_count,
        p.pricing_type,
        p.input_cost,
        p.output_cost,
        p.cost
      FROM ai_model_marketplace_models m
      LEFT JOIN ai_model_marketplace_reviews r ON m.id = r.model_id
      LEFT JOIN ai_model_marketplace_pricing p ON m.id = p.model_id
      WHERE m.is_active = true
    `;

    const params: any[] = [];
    let paramCount = 1;

    // Search conditions
    if (search) {
      query += ` AND (m.name ILIKE $${paramCount} OR m.description ILIKE $${paramCount} OR m.tags @> $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    if (category) {
      query += ` AND m.category = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    if (provider) {
      query += ` AND m.provider = $${paramCount}`;
      params.push(provider);
      paramCount++;
    }

    if (modelType) {
      query += ` AND m.model_type = $${paramCount}`;
      params.push(modelType);
      paramCount++;
    }

    if (license) {
      query += ` AND m.license = $${paramCount}`;
      params.push(license);
      paramCount++;
    }

    if (openSource !== undefined) {
      query += ` AND m.open_source = $${paramCount}`;
      params.push(openSource);
      paramCount++;
    }

    if (free !== undefined) {
      query += ` AND p.pricing_type = $${paramCount}`;
      params.push(free ? 'free' : 'paid');
      paramCount++;
    }

    if (featured !== undefined) {
      query += ` AND m.featured = $${paramCount}`;
      params.push(featured);
      paramCount++;
    }

    if (verified !== undefined) {
      query += ` AND (m.is_verified = $${paramCount} OR m.provider_verified = $${paramCount})`;
      params.push(verified);
      paramCount++;
    }

    if (tags && tags.length > 0) {
      query += ` AND m.tags && $${paramCount}`;
      params.push(tags);
      paramCount++;
    }

    if (minRating !== undefined) {
      query += ` AND COALESCE(AVG(r.rating), 0) >= $${paramCount}`;
      params.push(minRating);
      paramCount++;
    }

    if (maxCost !== undefined) {
      query += ` AND p.cost <= $${paramCount}`;
      params.push(maxCost);
      paramCount++;
    }

    if (minPerformance !== undefined) {
      query += ` AND m.performance_metrics->>'accuracy'::float >= $${paramCount}`;
      params.push(minPerformance);
      paramCount++;
    }

    // Group by and aggregation
    query += ` GROUP BY m.id, p.pricing_type, p.input_cost, p.output_cost, p.cost`;

    // Sorting
    const sortColumnMap = {
      'name': 'm.name',
      'rating': 'AVG(r.rating)',
      'downloads': 'm.total_downloads',
      'recent': 'm.release_date',
      'price': 'p.cost',
      'performance': "m.performance_metrics->>'accuracy'"
    };

    const sortColumn = sortColumnMap[sortBy] || 'm.name';
    query += ` ORDER BY ${sortColumn} ${sortOrder.toUpperCase()}`;

    // Pagination
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    // Get total count
    const countQuery = `
      SELECT COUNT(DISTINCT m.id) as total
      FROM ai_model_marketplace_models m
      LEFT JOIN ai_model_marketplace_pricing p ON m.id = p.model_id
      WHERE m.is_active = true
    `;

    const countParams = [...params.slice(0, paramCount - 2)]; // Remove limit and offset
    const countResult = await this.pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    // Execute main query
    const result = await this.pool.query(query, params);
    const models = result.rows.map(row => ({
      ...this.mapDbResultToModel(row),
      avgRating: parseFloat(row.avg_rating) || 0,
      reviewCount: parseInt(row.review_count) || 0,
      pricing: {
        pricingType: row.pricing_type,
        inputCost: parseFloat(row.input_cost) || 0,
        outputCost: parseFloat(row.output_cost) || 0,
        cost: parseFloat(row.cost) || 0
      }
    }));

    const totalPages = Math.ceil(total / limit);

    return {
      models,
      total,
      page: Math.floor(offset / limit) + 1,
      totalPages
    };
  }

  /**
   * Get a specific model by ID
   */
  async getModelById(modelId: string): Promise<AIModel | null> {
    const query = `
      SELECT 
        m.*,
        AVG(r.rating) as avg_rating,
        COUNT(r.id) as review_count
      FROM ai_model_marketplace_models m
      LEFT JOIN ai_model_marketplace_reviews r ON m.id = r.model_id
      WHERE m.id = $1 AND m.is_active = true
      GROUP BY m.id;
    `;

    const result = await this.pool.query(query, [modelId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      ...this.mapDbResultToModel(row),
      avgRating: parseFloat(row.avg_rating) || 0,
      reviewCount: parseInt(row.review_count) || 0
    };
  }

  /**
   * Create pricing for a model
   */
  async createPricing(client: any, modelId: string, pricingData: ModelPricing): Promise<void> {
    const query = `
      INSERT INTO ai_model_marketplace_pricing (
        id, model_id, pricing_type, currency, input_cost, output_cost, cost,
        cost_unit, subscription_tiers, discount_info, is_active, effective_from,
        effective_to
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    `;

    const values = [
      uuidv4(),
      modelId,
      pricingData.pricingType,
      pricingData.currency,
      pricingData.inputCost,
      pricingData.outputCost,
      pricingData.cost,
      pricingData.costUnit,
      JSON.stringify(pricingData.subscriptionTiers || []),
      JSON.stringify(pricingData.discountInfo || {}),
      pricingData.isActive ?? true,
      pricingData.effectiveFrom,
      pricingData.effectiveTo
    ];

    await client.query(query, values);
  }

  /**
   * Create performance metrics for a model
   */
  async createPerformance(client: any, modelId: string, performanceData: ModelPerformance): Promise<void> {
    const query = `
      INSERT INTO ai_model_marketplace_performance (
        id, model_id, accuracy, precision, recall, f1_score, response_time,
        throughput, latency, success_rate, availability, benchmarks,
        custom_metrics, test_date, tested_by, environment
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
    `;

    const values = [
      uuidv4(),
      modelId,
      performanceData.accuracy,
      performanceData.precision,
      performanceData.recall,
      performanceData.f1Score,
      performanceData.responseTime,
      performanceData.throughput,
      performanceData.latency,
      performanceData.successRate,
      performanceData.availability,
      JSON.stringify(performanceData.benchmarks || []),
      JSON.stringify(performanceData.customMetrics || {}),
      performanceData.testDate,
      performanceData.testedBy,
      performanceData.environment
    ];

    await client.query(query, values);
  }

  /**
   * Create model version
   */
  async createVersion(client: any, modelId: string, versionData: ModelVersion): Promise<void> {
    const query = `
      INSERT INTO ai_model_marketplace_versions (
        model_id, version, release_date, changelog, is_latest, deprecated,
        supported_until
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;

    const values = [
      modelId,
      versionData.version,
      versionData.releaseDate,
      versionData.changelog,
      versionData.isLatest ?? false,
      versionData.deprecated ?? false,
      versionData.supportedUntil
    ];

    await client.query(query, values);
  }

  /**
   * Submit a review for a model
   */
  async submitReview(reviewData: Partial<ModelReview>): Promise<ModelReview> {
    const query = `
      INSERT INTO ai_model_marketplace_reviews (
        id, model_id, user_id, rating, title, content, pros, cons,
        verified, helpful, not_helpful, created_at, updated_at, tags
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;

    const values = [
      uuidv4(),
      reviewData.modelId,
      reviewData.userId,
      reviewData.rating,
      reviewData.title,
      reviewData.content,
      JSON.stringify(reviewData.pros || []),
      JSON.stringify(reviewData.cons || []),
      reviewData.verified ?? false,
      reviewData.helpful ?? 0,
      reviewData.notHelpful ?? 0,
      new Date(),
      new Date(),
      JSON.stringify(reviewData.tags || [])
    ];

    const result = await this.pool.query(query, values);
    return this.mapDbResultToReview(result.rows[0]);
  }

  /**
   * Get reviews for a model
   */
  async getModelReviews(modelId: string, options: {
    limit?: number;
    offset?: number;
    verified?: boolean;
    minRating?: number;
    sortBy?: 'recent' | 'rating' | 'helpful';
  } = {}): Promise<{ reviews: ModelReview[], total: number }> {
    const { limit = 10, offset = 0, verified, minRating, sortBy = 'recent' } = options;

    let query = `
      SELECT * FROM ai_model_marketplace_reviews 
      WHERE model_id = $1
    `;

    const params: any[] = [modelId];
    let paramCount = 2;

    if (verified !== undefined) {
      query += ` AND verified = $${paramCount}`;
      params.push(verified);
      paramCount++;
    }

    if (minRating !== undefined) {
      query += ` AND rating >= $${paramCount}`;
      params.push(minRating);
      paramCount++;
    }

    const sortColumnMap = {
      'recent': 'created_at DESC',
      'rating': 'rating DESC',
      'helpful': 'helpful DESC'
    };

    query += ` ORDER BY ${sortColumnMap[sortBy] || sortColumnMap.recent}`;
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await this.pool.query(query, params);
    const reviews = result.rows.map(row => this.mapDbResultToReview(row));

    const countQuery = `
      SELECT COUNT(*) as total 
      FROM ai_model_marketplace_reviews 
      WHERE model_id = $1
    `;
    const countResult = await this.pool.query(countQuery, [modelId]);
    const total = parseInt(countResult.rows[0].total);

    return { reviews, total };
  }

  /**
   * Track model usage
   */
  async trackUsage(usageData: Partial<ModelUsage>): Promise<void> {
    const query = `
      INSERT INTO ai_model_marketplace_usage (
        id, model_id, user_id, team_id, project_id, session_id, request_id,
        input_tokens, output_tokens, cost, duration, success, error_message,
        metadata, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    `;

    const values = [
      uuidv4(),
      usageData.modelId,
      usageData.userId,
      usageData.teamId,
      usageData.projectId,
      usageData.sessionId,
      usageData.requestId,
      usageData.inputTokens || 0,
      usageData.outputTokens || 0,
      usageData.cost || 0,
      usageData.duration || 0,
      usageData.success ?? true,
      usageData.errorMessage,
      JSON.stringify(usageData.metadata || {}),
      new Date()
    ];

    await this.pool.query(query, values);

    // Update model download statistics
    await this.updateModelStatistics(usageData.modelId!);
  }

  /**
   * Generate recommendations for a user
   */
  async generateRecommendations(userId: string, limit: number = 10): Promise<ModelRecommendation[]> {
    // Get user's usage history
    const usageQuery = `
      SELECT m.model_id, m.category, m.model_type, COUNT(*) as usage_count
      FROM ai_model_marketplace_usage u
      JOIN ai_model_marketplace_models m ON u.model_id = m.id
      WHERE u.user_id = $1 AND u.success = true
      GROUP BY m.model_id, m.category, m.model_type
      ORDER BY usage_count DESC
      LIMIT 50;
    `;

    const usageResult = await this.pool.query(usageQuery, [userId]);
    const userHistory = usageResult.rows;

    if (userHistory.length === 0) {
      // New user - return popular/trending models
      const popularQuery = `
        SELECT 
          m.id as model_id,
          0.5 as score,
          'Popular model for new users' as reason,
          m.category,
          0.3 as confidence
        FROM ai_model_marketplace_models m
        WHERE m.is_active = true AND m.featured = true
        ORDER BY m.trending_score DESC, m.total_downloads DESC
        LIMIT $1;
      `;
      
      const popularResult = await this.pool.query(popularQuery, [limit]);
      return popularResult.rows.map(row => ({
        id: uuidv4(),
        userId,
        modelId: row.model_id,
        score: parseFloat(row.score),
        reason: row.reason,
        category: row.category,
        confidence: parseFloat(row.confidence),
        clicked: false,
        used: false,
        createdAt: new Date()
      }));
    }

    // Calculate recommendations based on usage patterns
    const categoryFrequency: Record<string, number> = {};
    const typeFrequency: Record<string, number> = {};

    userHistory.forEach(row => {
      categoryFrequency[row.category] = (categoryFrequency[row.category] || 0) + parseInt(row.usage_count);
      typeFrequency[row.model_type] = (typeFrequency[row.model_type] || 0) + parseInt(row.usage_count);
    });

    // Find similar models
    const recommendations: ModelRecommendation[] = [];
    
    // Get models in preferred categories
    for (const [category, frequency] of Object.entries(categoryFrequency)) {
      if (frequency >= 2) { // Only consider categories with significant usage
        const recQuery = `
          SELECT 
            m.id as model_id,
            m.name,
            0.8 as base_score,
            $1 as usage_weight
          FROM ai_model_marketplace_models m
          WHERE m.category = $2 
            AND m.is_active = true
            AND m.id NOT IN (SELECT model_id FROM ai_model_marketplace_usage WHERE user_id = $3)
          ORDER BY m.trending_score DESC, m.total_downloads DESC
          LIMIT $4;
        `;

        const recResult = await this.pool.query(recQuery, [
          frequency,
          category,
          userId,
          Math.ceil(limit / Object.keys(categoryFrequency).length)
        ]);

        recResult.rows.forEach(row => {
          recommendations.push({
            id: uuidv4(),
            userId,
            modelId: row.model_id,
            score: parseFloat(row.base_score) * (row.usage_weight / 10),
            reason: `Similar to models you've used in ${category}`,
            category,
            confidence: 0.7,
            clicked: false,
            used: false,
            createdAt: new Date()
          });
        });
      }
    }

    // Get models of preferred types
    for (const [modelType, frequency] of Object.entries(typeFrequency)) {
      if (frequency >= 2) {
        const recQuery = `
          SELECT 
            m.id as model_id,
            0.6 as base_score,
            $1 as usage_weight
          FROM ai_model_marketplace_models m
          WHERE m.model_type = $2 
            AND m.is_active = true
            AND m.id NOT IN (SELECT model_id FROM ai_model_marketplace_usage WHERE user_id = $3)
          ORDER BY m.trending_score DESC, m.total_downloads DESC
          LIMIT $4;
        `;

        const recResult = await this.pool.query(recQuery, [
          frequency,
          modelType,
          userId,
          Math.ceil(limit / Object.keys(typeFrequency).length)
        ]);

        recResult.rows.forEach(row => {
          recommendations.push({
            id: uuidv4(),
            userId,
            modelId: row.model_id,
            score: parseFloat(row.base_score) * (row.usage_weight / 10),
            reason: `Models of ${modelType} type you've used`,
            category: modelType,
            confidence: 0.6,
            clicked: false,
            used: false,
            createdAt: new Date()
          });
        });
      }
    }

    // Sort by score and return top recommendations
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  /**
   * Get featured/trending models
   */
  async getFeaturedModels(limit: number = 10): Promise<AIModel[]> {
    const query = `
      SELECT 
        m.*,
        AVG(r.rating) as avg_rating,
        COUNT(r.id) as review_count
      FROM ai_model_marketplace_models m
      LEFT JOIN ai_model_marketplace_reviews r ON m.id = r.model_id
      WHERE m.featured = true AND m.is_active = true
      GROUP BY m.id
      ORDER BY m.trending_score DESC, m.total_downloads DESC
      LIMIT $1;
    `;

    const result = await this.pool.query(query, [limit]);
    return result.rows.map(row => ({
      ...this.mapDbResultToModel(row),
      avgRating: parseFloat(row.avg_rating) || 0,
      reviewCount: parseInt(row.review_count) || 0
    }));
  }

  /**
   * Get popular models
   */
  async getPopularModels(limit: number = 10): Promise<AIModel[]> {
    const query = `
      SELECT 
        m.*,
        AVG(r.rating) as avg_rating,
        COUNT(r.id) as review_count
      FROM ai_model_marketplace_models m
      LEFT JOIN ai_model_marketplace_reviews r ON m.id = r.model_id
      WHERE m.is_active = true
      GROUP BY m.id
      ORDER BY m.total_downloads DESC, m.monthly_downloads DESC
      LIMIT $1;
    `;

    const result = await this.pool.query(query, [limit]);
    return result.rows.map(row => ({
      ...this.mapDbResultToModel(row),
      avgRating: parseFloat(row.avg_rating) || 0,
      reviewCount: parseInt(row.review_count) || 0
    }));
  }

  /**
   * Get recent models
   */
  async getRecentModels(limit: number = 10): Promise<AIModel[]> {
    const query = `
      SELECT 
        m.*,
        AVG(r.rating) as avg_rating,
        COUNT(r.id) as review_count
      FROM ai_model_marketplace_models m
      LEFT JOIN ai_model_marketplace_reviews r ON m.id = r.model_id
      WHERE m.is_active = true
      GROUP BY m.id
      ORDER BY m.release_date DESC
      LIMIT $1;
    `;

    const result = await this.pool.query(query, [limit]);
    return result.rows.map(row => ({
      ...this.mapDbResultToModel(row),
      avgRating: parseFloat(row.avg_rating) || 0,
      reviewCount: parseInt(row.review_count) || 0
    }));
  }

  /**
   * Get model categories
   */
  async getCategories(): Promise<Array<{ name: string, count: number, description?: string }>> {
    const query = `
      SELECT 
        category as name,
        COUNT(*) as count,
        COUNT(CASE WHEN featured = true THEN 1 END) as featured_count
      FROM ai_model_marketplace_models
      WHERE is_active = true
      GROUP BY category
      ORDER BY count DESC;
    `;

    const result = await this.pool.query(query);
    return result.rows.map(row => ({
      name: row.name,
      count: parseInt(row.count),
      featured_count: parseInt(row.featured_count)
    }));
  }

  /**
   * Get providers
   */
  async getProviders(): Promise<Array<{ name: string, count: number, verified?: boolean }>> {
    const query = `
      SELECT 
        provider as name,
        COUNT(*) as count,
        COUNT(CASE WHEN provider_verified = true THEN 1 END) as verified_count
      FROM ai_model_marketplace_models
      WHERE is_active = true
      GROUP BY provider
      ORDER BY count DESC;
    `;

    const result = await this.pool.query(query);
    return result.rows.map(row => ({
      name: row.name,
      count: parseInt(row.count),
      verified_count: parseInt(row.verified_count)
    }));
  }

  /**
   * Update model usage statistics
   */
  private async updateModelStatistics(modelId: string): Promise<void> {
    const query = `
      UPDATE ai_model_marketplace_models 
      SET 
        total_downloads = total_downloads + 1,
        monthly_downloads = monthly_downloads + 1,
        updated_at = NOW()
      WHERE id = $1;
    `;

    await this.pool.query(query, [modelId]);
  }

  /**
   * Map database result to AIModel interface
   */
  private mapDbResultToModel(row: any): AIModel {
    return {
      id: row.id,
      name: row.name,
      provider: row.provider,
      modelType: row.model_type,
      category: row.category,
      description: row.description,
      longDescription: row.long_description,
      capabilities: JSON.parse(row.capabilities || '[]'),
      inputFormat: JSON.parse(row.input_format || '{}'),
      outputFormat: JSON.parse(row.output_format || '{}'),
      modelSize: row.model_size,
      contextWindow: row.context_window,
      maxTokens: row.max_tokens,
      languages: JSON.parse(row.languages || '[]'),
      license: row.license,
      releaseDate: row.release_date,
      lastUpdated: row.last_updated,
      isActive: row.is_active,
      isVerified: row.is_verified,
      providerVerified: row.provider_verified,
      openSource: row.open_source,
      customTuning: row.custom_tuning,
      apiEndpoint: row.api_endpoint,
      baseUrl: row.base_url,
      authType: row.auth_type,
      rateLimits: JSON.parse(row.rate_limits || '{}'),
      environment: row.environment,
      tags: JSON.parse(row.tags || '[]'),
      useCases: JSON.parse(row.use_cases || '[]'),
      compatibility: JSON.parse(row.compatibility || '[]'),
      hardware: JSON.parse(row.hardware || '[]'),
      deployment: JSON.parse(row.deployment || '[]'),
      documentation: row.documentation,
      examples: JSON.parse(row.examples || '[]'),
      isPublished: row.is_published,
      publishedAt: row.published_at,
      createdBy: row.created_by,
      updatedBy: row.updated_by,
      status: row.status,
      priority: row.priority,
      featured: row.featured,
      trendingScore: row.trending_score,
      monthlyDownloads: row.monthly_downloads,
      totalDownloads: row.total_downloads,
      revenue: row.revenue,
      pricing: {
        id: '',
        modelId: row.id,
        pricingType: 'free', // This will be populated by join
        currency: 'USD',
        inputCost: 0,
        outputCost: 0,
        cost: 0,
        costUnit: 'per_request',
        subscriptionTiers: [],
        discountInfo: {},
        isActive: true,
        effectiveFrom: new Date()
      },
      performance: {
        id: '',
        modelId: row.id,
        accuracy: 0,
        precision: 0,
        recall: 0,
        f1Score: 0,
        responseTime: 0,
        throughput: 0,
        latency: 0,
        successRate: 0,
        availability: 0,
        benchmarks: [],
        customMetrics: {},
        testDate: new Date(),
        testedBy: '',
        environment: 'production'
      },
      versions: [],
      metadata: JSON.parse(row.metadata || '{}')
    };
  }

  /**
   * Map database result to ModelReview interface
   */
  private mapDbResultToReview(row: any): ModelReview {
    return {
      id: row.id,
      modelId: row.model_id,
      userId: row.user_id,
      rating: row.rating,
      title: row.title,
      content: row.content,
      pros: JSON.parse(row.pros || '[]'),
      cons: JSON.parse(row.cons || '[]'),
      verified: row.verified,
      verifiedBy: row.verified_by,
      verifiedAt: row.verified_at,
      helpful: row.helpful,
      notHelpful: row.not_helpful,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      tags: JSON.parse(row.tags || '[]'),
      response: row.response,
      responseBy: row.response_by,
      responseAt: row.response_at
    };
  }
}

// Export pre-defined models catalog
export const PREDEFINED_MODELS: Partial<AIModel>[] = [
  // GPT Models
  {
    name: 'GPT-4',
    provider: PROVIDERS.OPENAI,
    modelType: MODEL_TYPES.TEXT_GENERATION,
    category: MODEL_CATEGORIES.NLP,
    description: 'Advanced language model for text generation, coding, and reasoning',
    capabilities: ['text-generation', 'coding', 'reasoning', 'analysis', 'creative-writing'],
    modelSize: '176B parameters',
    contextWindow: 8192,
    maxTokens: 4096,
    languages: ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Dutch', 'Russian'],
    license: 'Proprietary',
    openSource: false,
    customTuning: true,
    apiEndpoint: 'https://api.openai.com/v1/chat/completions',
    baseUrl: 'https://api.openai.com/v1',
    authType: 'api-key',
    tags: ['llm', 'text-generation', 'coding', 'reasoning'],
    useCases: ['Content Creation', 'Code Generation', 'Data Analysis', 'Creative Writing'],
    hardware: ['GPU'],
    deployment: ['cloud'],
    examples: [
      {
        title: 'Code Generation',
        description: 'Generate Python code from natural language description',
        code: 'Create a function to calculate fibonacci numbers'
      }
    ],
    featured: true,
    pricing: {
      pricingType: 'paid',
      currency: 'USD',
      inputCost: 0.03,
      outputCost: 0.06,
      cost: 0.03,
      costUnit: 'per_token',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  {
    name: 'GPT-3.5-turbo',
    provider: PROVIDERS.OPENAI,
    modelType: MODEL_TYPES.TEXT_GENERATION,
    category: MODEL_CATEGORIES.NLP,
    description: 'Fast and efficient language model for chat and text generation',
    capabilities: ['text-generation', 'chat', 'summarization'],
    modelSize: '175B parameters',
    contextWindow: 4096,
    maxTokens: 4096,
    languages: ['English', 'Spanish', 'French', 'German', 'Italian'],
    license: 'Proprietary',
    openSource: false,
    customTuning: true,
    apiEndpoint: 'https://api.openai.com/v1/chat/completions',
    baseUrl: 'https://api.openai.com/v1',
    authType: 'api-key',
    tags: ['llm', 'text-generation', 'chat', 'fast'],
    useCases: ['Chatbots', 'Content Generation', 'Summarization', 'Translation'],
    featured: false,
    pricing: {
      pricingType: 'paid',
      currency: 'USD',
      inputCost: 0.0015,
      outputCost: 0.002,
      cost: 0.0015,
      costUnit: 'per_token',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // Claude Models
  {
    name: 'Claude-3 Opus',
    provider: PROVIDERS.ANTHROPIC,
    modelType: MODEL_TYPES.TEXT_GENERATION,
    category: MODEL_CATEGORIES.NLP,
    description: 'Most intelligent Claude model for complex reasoning and analysis',
    capabilities: ['analysis', 'reasoning', 'creative-writing', 'coding'],
    modelSize: '175B parameters',
    contextWindow: 200000,
    maxTokens: 4096,
    languages: ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese'],
    license: 'Proprietary',
    openSource: false,
    customTuning: false,
    apiEndpoint: 'https://api.anthropic.com/v1/messages',
    baseUrl: 'https://api.anthropic.com/v1',
    authType: 'api-key',
    tags: ['llm', 'analysis', 'reasoning', 'large-context'],
    useCases: ['Data Analysis', 'Research', 'Complex Reasoning', 'Document Analysis'],
    featured: true,
    pricing: {
      pricingType: 'paid',
      currency: 'USD',
      inputCost: 0.015,
      outputCost: 0.075,
      cost: 0.015,
      costUnit: 'per_token',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  {
    name: 'Claude-3 Sonnet',
    provider: PROVIDERS.ANTHROPIC,
    modelType: MODEL_TYPES.TEXT_GENERATION,
    category: MODEL_CATEGORIES.NLP,
    description: 'Balanced Claude model for everyday tasks with strong performance',
    capabilities: ['text-generation', 'analysis', 'coding', 'creative-writing'],
    modelSize: '70B parameters',
    contextWindow: 200000,
    maxTokens: 4096,
    languages: ['English', 'Spanish', 'French', 'German', 'Italian'],
    license: 'Proprietary',
    openSource: false,
    customTuning: false,
    apiEndpoint: 'https://api.anthropic.com/v1/messages',
    baseUrl: 'https://api.anthropic.com/v1',
    authType: 'api-key',
    tags: ['llm', 'balanced', 'versatile'],
    useCases: ['Content Creation', 'Customer Support', 'General AI Tasks'],
    featured: false,
    pricing: {
      pricingType: 'paid',
      currency: 'USD',
      inputCost: 0.003,
      outputCost: 0.015,
      cost: 0.003,
      costUnit: 'per_token',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // LLaMA Models
  {
    name: 'Llama 2 70B',
    provider: PROVIDERS.META,
    modelType: MODEL_TYPES.TEXT_GENERATION,
    category: MODEL_CATEGORIES.NLP,
    description: 'Open-source language model by Meta for research and commercial use',
    capabilities: ['text-generation', 'reasoning', 'coding'],
    modelSize: '70B parameters',
    contextWindow: 4096,
    maxTokens: 4096,
    languages: ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese'],
    license: 'Llama 2 Community License',
    openSource: true,
    customTuning: true,
    apiEndpoint: 'https://api.together.xyz/v1/chat/completions',
    baseUrl: 'https://api.together.xyz/v1',
    authType: 'api-key',
    tags: ['llm', 'open-source', 'research', 'commercial-use'],
    useCases: ['Research', 'Content Generation', 'Chatbots', 'Fine-tuning'],
    featured: true,
    pricing: {
      pricingType: 'freemium',
      currency: 'USD',
      inputCost: 0.0008,
      outputCost: 0.0008,
      cost: 0.0008,
      costUnit: 'per_token',
      subscriptionTiers: [
        {
          name: 'Free Tier',
          price: 0,
          interval: 'month',
          features: ['10,000 tokens/month', 'Basic support'],
          limits: { monthlyTokens: 10000 }
        }
      ],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // DALL-E Models
  {
    name: 'DALL-E 3',
    provider: PROVIDERS.OPENAI,
    modelType: MODEL_TYPES.IMAGE_GENERATION,
    category: MODEL_CATEGORIES.GENERATIVE,
    description: 'Advanced AI image generation model with improved prompt adherence',
    capabilities: ['image-generation', 'image-editing', 'style-transfer'],
    modelSize: '5.5B parameters',
    contextWindow: 0,
    maxTokens: 1000,
    languages: ['English'],
    license: 'Proprietary',
    openSource: false,
    customTuning: false,
    apiEndpoint: 'https://api.openai.com/v1/images/generations',
    baseUrl: 'https://api.openai.com/v1',
    authType: 'api-key',
    tags: ['image-generation', 'art', 'creative', 'text-to-image'],
    useCases: ['Digital Art', 'Marketing Images', 'Product Design', 'Creative Projects'],
    featured: true,
    pricing: {
      pricingType: 'paid',
      currency: 'USD',
      inputCost: 0,
      outputCost: 0,
      cost: 0.040,
      costUnit: 'per_request',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // Stable Diffusion Models
  {
    name: 'Stable Diffusion XL',
    provider: PROVIDERS.HUGGINGFACE,
    modelType: MODEL_TYPES.IMAGE_GENERATION,
    category: MODEL_CATEGORIES.GENERATIVE,
    description: 'Open-source high-resolution image generation model',
    capabilities: ['image-generation', 'style-transfer', 'image-to-image'],
    modelSize: '3.5B parameters',
    contextWindow: 0,
    maxTokens: 75,
    languages: ['English'],
    license: 'CreativeML Open RAIL-M',
    openSource: true,
    customTuning: true,
    apiEndpoint: 'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0',
    baseUrl: 'https://api-inference.huggingface.co',
    authType: 'api-key',
    tags: ['image-generation', 'open-source', 'high-resolution'],
    useCases: ['Art Creation', 'Design', 'Prototyping', 'Educational'],
    featured: false,
    pricing: {
      pricingType: 'freemium',
      currency: 'USD',
      inputCost: 0,
      outputCost: 0,
      cost: 0,
      costUnit: 'per_request',
      subscriptionTiers: [
        {
          name: 'Free',
          price: 0,
          interval: 'month',
          features: ['1000 requests/month', 'Community support'],
          limits: { monthlyRequests: 1000 }
        }
      ],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // ResNet Models
  {
    name: 'ResNet-50',
    provider: PROVIDERS.HUGGINGFACE,
    modelType: MODEL_TYPES.IMAGE_RECOGNITION,
    category: MODEL_CATEGORIES.COMPUTER_VISION,
    description: 'Deep residual network for image classification with 50 layers',
    capabilities: ['image-classification', 'feature-extraction'],
    modelSize: '25M parameters',
    contextWindow: 0,
    maxTokens: 0,
    languages: ['English'],
    license: 'Apache 2.0',
    openSource: true,
    customTuning: true,
    apiEndpoint: 'https://api-inference.huggingface.co/models/microsoft/resnet-50',
    baseUrl: 'https://api-inference.huggingface.co',
    authType: 'api-key',
    tags: ['image-classification', 'computer-vision', 'object-recognition'],
    useCases: ['Image Classification', 'Object Recognition', 'Medical Imaging', 'Quality Control'],
    featured: false,
    pricing: {
      pricingType: 'free',
      currency: 'USD',
      inputCost: 0,
      outputCost: 0,
      cost: 0,
      costUnit: 'per_request',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // YOLO Models
  {
    name: 'YOLOv8',
    provider: PROVIDERS.HUGGINGFACE,
    modelType: MODEL_TYPES.OBJECT_DETECTION,
    category: MODEL_CATEGORIES.COMPUTER_VISION,
    description: 'State-of-the-art object detection model with real-time performance',
    capabilities: ['object-detection', 'instance-segmentation', 'pose-estimation'],
    modelSize: '6.2M - 80.4M parameters',
    contextWindow: 0,
    maxTokens: 0,
    languages: ['English'],
    license: 'AGPL-3.0',
    openSource: true,
    customTuning: true,
    apiEndpoint: 'https://api-inference.huggingface.co/models/ultralytics/ultralytics',
    baseUrl: 'https://api-inference.huggingface.co',
    authType: 'api-key',
    tags: ['object-detection', 'real-time', 'computer-vision'],
    useCases: ['Security Systems', 'Autonomous Vehicles', 'Retail Analytics', 'Industrial Inspection'],
    featured: true,
    pricing: {
      pricingType: 'free',
      currency: 'USD',
      inputCost: 0,
      outputCost: 0,
      cost: 0,
      costUnit: 'per_request',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // BERT Models
  {
    name: 'BERT-base-uncased',
    provider: PROVIDERS.HUGGINGFACE,
    modelType: MODEL_TYPES.TEXT_GENERATION,
    category: MODEL_CATEGORIES.NLP,
    description: 'Bidirectional encoder representations from transformers for NLP tasks',
    capabilities: ['text-classification', 'named-entity-recognition', 'sentiment-analysis'],
    modelSize: '110M parameters',
    contextWindow: 512,
    maxTokens: 512,
    languages: ['English'],
    license: 'Apache 2.0',
    openSource: true,
    customTuning: true,
    apiEndpoint: 'https://api-inference.huggingface.co/models/bert-base-uncased',
    baseUrl: 'https://api-inference.huggingface.co',
    authType: 'api-key',
    tags: ['nlp', 'text-classification', 'sentiment-analysis'],
    useCases: ['Sentiment Analysis', 'Text Classification', 'Named Entity Recognition', 'Question Answering'],
    featured: false,
    pricing: {
      pricingType: 'free',
      currency: 'USD',
      inputCost: 0,
      outputCost: 0,
      cost: 0,
      costUnit: 'per_request',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // Whisper Models
  {
    name: 'Whisper large-v2',
    provider: PROVIDERS.OPENAI,
    modelType: MODEL_TYPES.SPEECH_RECOGNITION,
    category: MODEL_CATEGORIES.AUDIO,
    description: 'Multilingual speech recognition model with robust performance',
    capabilities: ['speech-to-text', 'transcription', 'translation'],
    modelSize: '1.55B parameters',
    contextWindow: 0,
    maxTokens: 0,
    languages: ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Dutch', 'Russian', 'Japanese', 'Korean', 'Chinese'],
    license: 'Proprietary',
    openSource: false,
    customTuning: false,
    apiEndpoint: 'https://api.openai.com/v1/audio/transcriptions',
    baseUrl: 'https://api.openai.com/v1',
    authType: 'api-key',
    tags: ['speech-recognition', 'transcription', 'multilingual'],
    useCases: ['Transcription Services', 'Voice Assistants', 'Meeting Minutes', 'Content Accessibility'],
    featured: true,
    pricing: {
      pricingType: 'paid',
      currency: 'USD',
      inputCost: 0,
      outputCost: 0,
      cost: 0.006,
      costUnit: 'per_minute',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // Code Models
  {
    name: 'CodeLlama 34B',
    provider: PROVIDERS.META,
    modelType: MODEL_TYPES.CODE_GENERATION,
    category: MODEL_CATEGORIES.DEVELOPMENT,
    description: 'Code-specialized language model for programming tasks',
    capabilities: ['code-generation', 'code-completion', 'code-explanation', 'debugging'],
    modelSize: '34B parameters',
    contextWindow: 16384,
    maxTokens: 16384,
    languages: ['Python', 'JavaScript', 'Java', 'C++', 'Go', 'Rust', 'TypeScript'],
    license: 'Llama 2 Community License',
    openSource: true,
    customTuning: true,
    apiEndpoint: 'https://api.together.xyz/v1/chat/completions',
    baseUrl: 'https://api.together.xyz/v1',
    authType: 'api-key',
    tags: ['code-generation', 'programming', 'development'],
    useCases: ['Code Generation', 'Code Review', 'Documentation', 'Educational Coding'],
    featured: true,
    pricing: {
      pricingType: 'freemium',
      currency: 'USD',
      inputCost: 0.001,
      outputCost: 0.001,
      cost: 0.001,
      costUnit: 'per_token',
      subscriptionTiers: [
        {
          name: 'Free',
          price: 0,
          interval: 'month',
          features: ['5,000 tokens/month', 'Community support'],
          limits: { monthlyTokens: 5000 }
        }
      ],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // Embedding Models
  {
    name: 'text-embedding-ada-002',
    provider: PROVIDERS.OPENAI,
    modelType: MODEL_TYPES.EMBEDDING,
    category: MODEL_CATEGORIES.NLP,
    description: 'High-quality text embeddings for semantic search and similarity',
    capabilities: ['text-embedding', 'semantic-search', 'similarity'],
    modelSize: '350M parameters',
    contextWindow: 8191,
    maxTokens: 8191,
    languages: ['English', 'Multilingual'],
    license: 'Proprietary',
    openSource: false,
    customTuning: false,
    apiEndpoint: 'https://api.openai.com/v1/embeddings',
    baseUrl: 'https://api.openai.com/v1',
    authType: 'api-key',
    tags: ['embeddings', 'semantic-search', 'similarity'],
    useCases: ['Semantic Search', 'Recommendation Systems', 'Content Matching', 'Clustering'],
    featured: false,
    pricing: {
      pricingType: 'paid',
      currency: 'USD',
      inputCost: 0,
      outputCost: 0,
      cost: 0.0001,
      costUnit: 'per_token',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  },
  // Translation Models
  {
    name: 'mBART-large-50',
    provider: PROVIDERS.FACEBOOK,
    modelType: MODEL_TYPES.TRANSLATION,
    category: MODEL_CATEGORIES.NLP,
    description: 'Multilingual sequence-to-sequence model for 50 languages',
    capabilities: ['machine-translation', 'text-summarization', 'dialogue-generation'],
    modelSize: '418M parameters',
    contextWindow: 1024,
    maxTokens: 1024,
    languages: ['50+ languages including English, Spanish, French, German, Chinese, Japanese'],
    license: 'Apache 2.0',
    openSource: true,
    customTuning: true,
    apiEndpoint: 'https://api-inference.huggingface.co/models/facebook/mbart-large-50-many-to-many-mmt',
    baseUrl: 'https://api-inference.huggingface.co',
    authType: 'api-key',
    tags: ['translation', 'multilingual', 'sequence-to-sequence'],
    useCases: ['Document Translation', 'Real-time Translation', 'Localization', 'Cross-lingual Search'],
    featured: false,
    pricing: {
      pricingType: 'free',
      currency: 'USD',
      inputCost: 0,
      outputCost: 0,
      cost: 0,
      costUnit: 'per_request',
      subscriptionTiers: [],
      discountInfo: {},
      isActive: true,
      effectiveFrom: new Date()
    }
  }
];

export default ModelMarketplaceService;