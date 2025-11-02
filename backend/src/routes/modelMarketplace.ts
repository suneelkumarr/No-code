import express from 'express';
import { ModelMarketplaceService, PREDEFINED_MODELS } from '../services/modelMarketplaceService';
import { DatabaseService } from '../services/databaseService';
import { logger } from '../utils/logger';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();
const dbService = new DatabaseService();
const modelMarketplaceService = new ModelMarketplaceService(dbService.pool);

// GET /api/models - Get models with search and filtering
router.get('/', async (req, res) => {
  try {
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
    } = req.query;

    const options = {
      search: search as string,
      category: category as string,
      provider: provider as string,
      modelType: modelType as string,
      license: license as string,
      openSource: openSource === 'true' ? true : openSource === 'false' ? false : undefined,
      free: free === 'true' ? true : free === 'false' ? false : undefined,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      verified: verified === 'true' ? true : verified === 'false' ? false : undefined,
      tags: tags ? (Array.isArray(tags) ? tags : [tags]) as string[] : undefined,
      minRating: minRating ? parseFloat(minRating as string) : undefined,
      maxCost: maxCost ? parseFloat(maxCost as string) : undefined,
      minPerformance: minPerformance ? parseFloat(minPerformance as string) : undefined,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string),
      sortBy: sortBy as any,
      sortOrder: sortOrder as any
    };

    const result = await modelMarketplaceService.getModels(options);
    
    res.json({
      success: true,
      data: result.models,
      pagination: {
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
        limit: options.limit,
        offset: options.offset
      },
      filters: options
    });

  } catch (error) {
    logger.error('Error getting models:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve models',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/models/categories - Get all model categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await modelMarketplaceService.getCategories();
    
    res.json({
      success: true,
      data: categories
    });

  } catch (error) {
    logger.error('Error getting categories:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve categories'
    });
  }
});

// GET /api/models/providers - Get all providers
router.get('/providers', async (req, res) => {
  try {
    const providers = await modelMarketplaceService.getProviders();
    
    res.json({
      success: true,
      data: providers
    });

  } catch (error) {
    logger.error('Error getting providers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve providers'
    });
  }
});

// GET /api/models/featured - Get featured models
router.get('/featured', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const models = await modelMarketplaceService.getFeaturedModels(parseInt(limit as string));
    
    res.json({
      success: true,
      data: models
    });

  } catch (error) {
    logger.error('Error getting featured models:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve featured models'
    });
  }
});

// GET /api/models/popular - Get popular models
router.get('/popular', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const models = await modelMarketplaceService.getPopularModels(parseInt(limit as string));
    
    res.json({
      success: true,
      data: models
    });

  } catch (error) {
    logger.error('Error getting popular models:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve popular models'
    });
  }
});

// GET /api/models/recent - Get recent models
router.get('/recent', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const models = await modelMarketplaceService.getRecentModels(parseInt(limit as string));
    
    res.json({
      success: true,
      data: models
    });

  } catch (error) {
    logger.error('Error getting recent models:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve recent models'
    });
  }
});

// GET /api/models/:id - Get specific model by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const model = await modelMarketplaceService.getModelById(id);
    
    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Model not found'
      });
    }
    
    res.json({
      success: true,
      data: model
    });

  } catch (error) {
    logger.error('Error getting model:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve model'
    });
  }
});

// GET /api/models/:id/reviews - Get model reviews
router.get('/:id/reviews', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10, offset = 0, verified, minRating, sortBy } = req.query;
    
    const options = {
      limit: parseInt(limit as string),
      offset: parseInt(offset as string),
      verified: verified === 'true' ? true : verified === 'false' ? false : undefined,
      minRating: minRating ? parseInt(minRating as string) : undefined,
      sortBy: sortBy as any
    };

    const result = await modelMarketplaceService.getModelReviews(id, options);
    
    res.json({
      success: true,
      data: result.reviews,
      pagination: {
        total: result.total,
        limit: options.limit,
        offset: options.offset
      }
    });

  } catch (error) {
    logger.error('Error getting model reviews:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve model reviews'
    });
  }
});

// POST /api/models - Create a new model (admin only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // TODO: Add authorization middleware to check admin role
    const modelData = req.body;
    const model = await modelMarketplaceService.createModel(modelData);
    
    res.status(201).json({
      success: true,
      data: model,
      message: 'Model created successfully'
    });

  } catch (error) {
    logger.error('Error creating model:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create model',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// POST /api/models/:id/reviews - Submit a review
router.post('/:id/reviews', authenticateToken, async (req, res) => {
  try {
    const { id: modelId } = req.params;
    const { rating, title, content, pros, cons, tags } = req.body;
    const userId = req.user?.id; // Assuming user is available from auth middleware

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const reviewData = {
      modelId,
      userId,
      rating,
      title,
      content,
      pros: pros || [],
      cons: cons || [],
      tags: tags || []
    };

    const review = await modelMarketplaceService.submitReview(reviewData);
    
    res.status(201).json({
      success: true,
      data: review,
      message: 'Review submitted successfully'
    });

  } catch (error) {
    logger.error('Error submitting review:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit review',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// POST /api/models/:id/usage - Track model usage
router.post('/:id/usage', authenticateToken, async (req, res) => {
  try {
    const { id: modelId } = req.params;
    const { sessionId, requestId, inputTokens, outputTokens, cost, duration, success, errorMessage, metadata } = req.body;
    const userId = req.user?.id;
    const teamId = req.user?.teamId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const usageData = {
      modelId,
      userId,
      teamId,
      sessionId,
      requestId,
      inputTokens,
      outputTokens,
      cost,
      duration,
      success,
      errorMessage,
      metadata
    };

    await modelMarketplaceService.trackUsage(usageData);
    
    res.json({
      success: true,
      message: 'Usage tracked successfully'
    });

  } catch (error) {
    logger.error('Error tracking usage:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to track usage'
    });
  }
});

// GET /api/models/recommendations - Get model recommendations for user
router.get('/recommendations', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { limit = 10 } = req.query;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const recommendations = await modelMarketplaceService.generateRecommendations(userId, parseInt(limit as string));
    
    res.json({
      success: true,
      data: recommendations
    });

  } catch (error) {
    logger.error('Error getting recommendations:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get recommendations'
    });
  }
});

// POST /api/models/seed - Seed predefined models (admin only)
router.post('/seed', authenticateToken, async (req, res) => {
  try {
    // TODO: Add authorization middleware to check admin role
    let seededCount = 0;
    
    for (const modelData of PREDEFINED_MODELS) {
      try {
        await modelMarketplaceService.createModel(modelData);
        seededCount++;
      } catch (error) {
        // Model might already exist, continue with others
        logger.warn(`Failed to seed model ${modelData.name}:`, error);
      }
    }
    
    res.json({
      success: true,
      data: { seededCount },
      message: `Successfully seeded ${seededCount} models`
    });

  } catch (error) {
    logger.error('Error seeding models:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to seed models'
    });
  }
});

// GET /api/models/search/suggestions - Get search suggestions
router.get('/search/suggestions', async (req, res) => {
  try {
    const { q, limit = 5 } = req.query;
    
    if (!q) {
      return res.json({
        success: true,
        data: []
      });
    }

    // Get models matching the search query
    const result = await modelMarketplaceService.getModels({
      search: q as string,
      limit: parseInt(limit as string),
      sortBy: 'popularity'
    });

    const suggestions = result.models.map(model => ({
      id: model.id,
      name: model.name,
      provider: model.provider,
      category: model.category,
      description: model.description,
      isVerified: model.isVerified || model.providerVerified
    }));
    
    res.json({
      success: true,
      data: suggestions
    });

  } catch (error) {
    logger.error('Error getting search suggestions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get search suggestions'
    });
  }
});

// GET /api/models/:id/compatibility - Check model compatibility
router.get('/:id/compatibility', async (req, res) => {
  try {
    const { id } = req.params;
    const { requirements } = req.query;
    
    const model = await modelMarketplaceService.getModelById(id);
    
    if (!model) {
      return res.status(404).json({
        success: false,
        error: 'Model not found'
      });
    }

    // Simple compatibility check (can be enhanced)
    const compatibility = {
      isCompatible: true,
      missingRequirements: [],
      warnings: [],
      recommendations: []
    };

    if (requirements) {
      const reqObj = JSON.parse(requirements as string);
      
      // Check programming languages
      if (reqObj.languages && model.languages.length > 0) {
        const missing = reqObj.languages.filter((lang: string) => !model.languages.includes(lang));
        if (missing.length > 0) {
          compatibility.missingRequirements.push(`Programming languages: ${missing.join(', ')}`);
        }
      }

      // Check hardware requirements
      if (reqObj.hardware && model.hardware.length > 0) {
        const hasHardware = reqObj.hardware.some((hw: string) => model.hardware.includes(hw));
        if (!hasHardware) {
          compatibility.warnings.push('Hardware requirements may not be met');
        }
      }
    }

    res.json({
      success: true,
      data: {
        model: {
          id: model.id,
          name: model.name,
          compatibility: model.compatibility,
          hardware: model.hardware,
          languages: model.languages
        },
        compatibility
      }
    });

  } catch (error) {
    logger.error('Error checking compatibility:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check compatibility'
    });
  }
});

// GET /api/models/stats/overview - Get marketplace overview stats
router.get('/stats/overview', async (req, res) => {
  try {
    const query = `
      SELECT 
        COUNT(*) as total_models,
        COUNT(CASE WHEN featured = true THEN 1 END) as featured_models,
        COUNT(CASE WHEN open_source = true THEN 1 END) as open_source_models,
        COUNT(CASE WHEN is_verified OR provider_verified THEN 1 END) as verified_models,
        AVG(monthly_downloads) as avg_monthly_downloads,
        SUM(total_downloads) as total_downloads,
        SUM(revenue) as total_revenue,
        COUNT(DISTINCT provider) as total_providers,
        COUNT(DISTINCT category) as total_categories
      FROM ai_model_marketplace_models 
      WHERE is_active = true;
    `;

    const result = await dbService.pool.query(query);
    const stats = result.rows[0];

    // Get category distribution
    const categoryQuery = `
      SELECT category, COUNT(*) as count
      FROM ai_model_marketplace_models 
      WHERE is_active = true
      GROUP BY category
      ORDER BY count DESC;
    `;

    const categoryResult = await dbService.pool.query(categoryQuery);

    res.json({
      success: true,
      data: {
        overview: {
          totalModels: parseInt(stats.total_models),
          featuredModels: parseInt(stats.featured_models),
          openSourceModels: parseInt(stats.open_source_models),
          verifiedModels: parseInt(stats.verified_models),
          avgMonthlyDownloads: parseFloat(stats.avg_monthly_downloads) || 0,
          totalDownloads: parseInt(stats.total_downloads),
          totalRevenue: parseFloat(stats.total_revenue) || 0,
          totalProviders: parseInt(stats.total_providers),
          totalCategories: parseInt(stats.total_categories)
        },
        categoryDistribution: categoryResult.rows.map(row => ({
          category: row.category,
          count: parseInt(row.count)
        }))
      }
    });

  } catch (error) {
    logger.error('Error getting marketplace stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get marketplace stats'
    });
  }
});

export default router;