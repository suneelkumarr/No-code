import { Pool } from 'pg';
import { ModelMarketplaceService, PREDEFINED_MODELS } from '../services/modelMarketplaceService';
import { logger } from '../utils/logger';

interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

/**
 * Database Seeding Script
 * Seeds the AI model marketplace with predefined models
 */

class DatabaseSeeder {
  private pool: Pool;
  private modelService: ModelMarketplaceService;

  constructor(config: DatabaseConfig) {
    this.pool = new Pool(config);
    this.modelService = new ModelMarketplaceService(this.pool);
  }

  async seedModels(): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      logger.info('Starting database seeding...');
      
      // Check if models already exist
      const existingCountResult = await client.query(
        'SELECT COUNT(*) FROM ai_model_marketplace_models WHERE is_active = true'
      );
      const existingCount = parseInt(existingCountResult.rows[0].count);
      
      if (existingCount > 0) {
        logger.info(`Found ${existingCount} existing models. Skipping seeding.`);
        return;
      }
      
      let seededCount = 0;
      let failedCount = 0;
      
      for (const modelData of PREDEFINED_MODELS) {
        try {
          await this.modelService.createModel(modelData);
          seededCount++;
          logger.info(`✓ Seeded model: ${modelData.name} by ${modelData.provider}`);
        } catch (error) {
          failedCount++;
          logger.error(`✗ Failed to seed model ${modelData.name}:`, error);
        }
      }
      
      // Insert some sample reviews for popular models
      await this.seedSampleReviews(client);
      
      await client.query('COMMIT');
      
      logger.info(`Seeding completed! Successfully seeded ${seededCount} models, ${failedCount} failed.`);
      
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Seeding failed:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  private async seedSampleReviews(client: any): Promise<void> {
    logger.info('Seeding sample reviews...');
    
    // Get some model IDs for reviews
    const modelsResult = await client.query(
      'SELECT id, name FROM ai_model_marketplace_models WHERE is_active = true LIMIT 5'
    );
    
    if (modelsResult.rows.length === 0) {
      logger.warn('No models found for reviews seeding');
      return;
    }

    const sampleReviews = [
      {
        rating: 5,
        title: 'Excellent performance for production use',
        content: 'This model has exceeded our expectations. The response quality is outstanding and the API is very reliable.',
        pros: ['High quality outputs', 'Fast response times', 'Reliable API', 'Good documentation'],
        cons: ['Can be expensive for high-volume usage'],
        tags: ['production', 'reliable', 'fast']
      },
      {
        rating: 4,
        title: 'Great for creative tasks',
        content: 'Perfect for generating creative content. The model understands context well and produces coherent results.',
        pros: ['Creative outputs', 'Context awareness', 'Versatile'],
        cons: ['Sometimes generates unrealistic content'],
        tags: ['creative', 'context', 'versatile']
      },
      {
        rating: 5,
        title: 'Best-in-class accuracy',
        content: 'Impressive accuracy on benchmarks. The performance metrics speak for themselves.',
        pros: ['High accuracy', 'Benchmark leader', 'Well tested'],
        cons: ['Limited customization options'],
        tags: ['accuracy', 'benchmark', 'tested']
      },
      {
        rating: 4,
        title: 'Good value for money',
        content: 'Provides excellent value with reasonable pricing for the quality delivered.',
        pros: ['Good value', 'Reasonable pricing', 'Quality results'],
        cons: ['No free tier for testing'],
        tags: ['value', 'pricing', 'quality']
      },
      {
        rating: 3,
        title: 'Decent but has room for improvement',
        content: 'The model works well but occasionally produces suboptimal results. Still usable for most applications.',
        pros: ['Usable results', 'Decent quality', 'Stable performance'],
        cons: ['Occasional inconsistencies', 'Needs prompt engineering'],
        tags: ['usable', 'stable', 'inconsistent']
      }
    ];

    // Create dummy user IDs for reviews (in real app, these would be actual users)
    for (let i = 0; i < Math.min(modelsResult.rows.length, sampleReviews.length); i++) {
      const model = modelsResult.rows[i];
      const review = sampleReviews[i];
      
      try {
        await client.query(`
          INSERT INTO ai_model_marketplace_reviews (
            id, model_id, user_id, rating, title, content, pros, cons,
            verified, helpful, created_at, tags
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `, [
          require('uuid').v4(),
          model.id,
          require('uuid').v4(), // Dummy user ID
          review.rating,
          review.title,
          review.content,
          JSON.stringify(review.pros),
          JSON.stringify(review.cons),
          i < 2, // First 2 reviews are verified
          Math.floor(Math.random() * 20), // Random helpful count
          new Date(),
          JSON.stringify(review.tags)
        ]);
        
        logger.info(`✓ Added review for ${model.name}: "${review.title}"`);
        
      } catch (error) {
        logger.error(`✗ Failed to add review for ${model.name}:`, error);
      }
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

// Environment configuration
const getDatabaseConfig = (): DatabaseConfig => {
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'ai_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password'
  };
};

// Main execution
async function main() {
  const config = getDatabaseConfig();
  const seeder = new DatabaseSeeder(config);
  
  try {
    await seeder.seedModels();
    logger.info('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('Database seeding failed:', error);
    process.exit(1);
  } finally {
    await seeder.close();
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export default DatabaseSeeder;