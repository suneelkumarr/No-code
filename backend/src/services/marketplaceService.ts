import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

/**
 * Component Marketplace Service
 * 
 * Comprehensive service for managing a component marketplace including:
 * - Component catalog management
 * - Advanced search and filtering
 * - Rating and review system
 * - Seller profile management
 * - Purchase and licensing system
 * - Analytics and recommendations
 * - Admin dashboard functionality
 */

// Component types and categories
export const COMPONENT_TYPES = {
  UI_COMPONENT: 'ui-component',
  DATA_VISUALIZATION: 'data-visualization',
  FORM: 'form',
  NAVIGATION: 'navigation',
  LAYOUT: 'layout',
  AUTHENTICATION: 'authentication',
  MEDIA: 'media',
  UTILITY: 'utility',
  TEMPLATE: 'template',
  PLUGIN: 'plugin'
} as const;

export const COMPONENT_CATEGORIES = {
  UI_COMPONENTS: 'ui-components',
  DATA_VISUALIZATION: 'data-visualization',
  FORMS: 'forms',
  NAVIGATION: 'navigation',
  LAYOUT: 'layout',
  AUTHENTICATION: 'authentication',
  MEDIA: 'media',
  UTILITY: 'utility',
  TEMPLATES: 'templates',
  PLUGINS: 'plugins'
} as const;

export const PRICING_TYPES = {
  FREE: 'free',
  FREEMIUM: 'freemium',
  PAID: 'paid',
  SUBSCRIPTION: 'subscription'
} as const;

export const VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended'
} as const;

// Interfaces
export interface Component {
  id: string;
  sellerId: string;
  name: string;
  slug: string;
  shortDescription: string;
  longDescription?: string;
  categoryId: string;
  subcategory?: string;
  version: string;
  versionNotes?: string;
  tags: string[];
  technologies: string[];
  languages: string[];
  frameworks: string[];
  
  componentType: string;
  complexityLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimatedHours?: number;
  fileSize?: number;
  fileFormats: string[];
  dependencies: any;
  
  pricingType: 'free' | 'freemium' | 'paid' | 'subscription';
  basePrice: number;
  currency: string;
  licenseType: string;
  commercialUse: boolean;
  redistribution: boolean;
  subscriptionTiers: any[];
  
  previewImages: string[];
  documentationUrl?: string;
  demoUrl?: string;
  sourceCodeUrl?: string;
  downloadUrl?: string;
  filePath?: string;
  checksum?: string;
  
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'suspended';
  approvalNotes?: string;
  approvedAt?: Date;
  approvedBy?: string;
  
  isPublished: boolean;
  publishedAt?: Date;
  isFeatured: boolean;
  isPremium: boolean;
  
  totalDownloads: number;
  monthlyDownloads: number;
  totalRevenue: number;
  rating: number;
  totalReviews: number;
  viewCount: number;
  likeCount: number;
  favoriteCount: number;
  
  seoTitle?: string;
  seoDescription?: string;
  keywords: string[];
  
  compatibility: any;
  requirements: any;
  changelog: any[];
  screenshots: any[];
  
  createdAt: Date;
  updatedAt: Date;
  lastDownloadedAt?: Date;
}

export interface SellerProfile {
  id: string;
  userId: string;
  businessName: string;
  description?: string;
  websiteUrl?: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  verificationStatus: 'pending' | 'verified' | 'rejected' | 'suspended';
  verificationDocuments: any[];
  verificationNotes?: string;
  verifiedAt?: Date;
  verifiedBy?: string;
  rating: number;
  totalReviews: number;
  totalSales: number;
  totalRevenue: number;
  profileImageUrl?: string;
  socialLinks: any;
  isActive: boolean;
  isSuspended: boolean;
  suspensionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ComponentReview {
  id: string;
  componentId: string;
  userId: string;
  rating: number;
  title?: string;
  content: string;
  pros: string[];
  cons: string[];
  isVerifiedPurchase: boolean;
  verifiedBy?: string;
  verificationDate?: Date;
  moderationStatus: 'pending' | 'approved' | 'rejected' | 'flagged';
  moderationNotes?: string;
  moderatedBy?: string;
  moderatedAt?: Date;
  helpfulVotes: number;
  unhelpfulVotes: number;
  replyContent?: string;
  replyBy?: string;
  replyAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchFilters {
  query?: string;
  categoryId?: string;
  tags?: string[];
  technologies?: string[];
  pricingType?: string;
  complexityLevel?: string;
  minRating?: number;
  maxPrice?: number;
  licenseType?: string;
  commercialUse?: boolean;
  featured?: boolean;
  sortBy?: 'name' | 'rating' | 'downloads' | 'price' | 'recent' | 'relevance';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface PurchaseData {
  componentId: string;
  buyerId: string;
  amount: number;
  currency?: string;
  paymentMethod?: string;
  licenseKey?: string;
}

export class MarketplaceService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Create a new component
   */
  async createComponent(componentData: Partial<Component>): Promise<Component> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const componentId = uuidv4();
      const now = new Date();
      const slug = this.generateSlug(componentData.name!);
      
      const query = `
        INSERT INTO components (
          id, seller_id, name, slug, short_description, long_description, category_id,
          subcategory, version, version_notes, tags, technologies, languages, frameworks,
          component_type, complexity_level, estimated_hours, file_size, file_formats,
          dependencies, pricing_type, base_price, currency, license_type, commercial_use,
          redistribution, subscription_tiers, preview_images, documentation_url, demo_url,
          source_code_url, download_url, file_path, checksum, status, is_published,
          is_featured, is_premium, seo_title, seo_description, keywords, compatibility,
          requirements, changelog, screenshots, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
          $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38,
          $39, $40, $41, $42, $43, $44, $45, $46, $47
        ) RETURNING *;
      `;
      
      const values = [
        componentId,
        componentData.sellerId,
        componentData.name,
        slug,
        componentData.shortDescription,
        componentData.longDescription,
        componentData.categoryId,
        componentData.subcategory,
        componentData.version || '1.0.0',
        componentData.versionNotes,
        componentData.tags || [],
        componentData.technologies || [],
        componentData.languages || [],
        componentData.frameworks || [],
        componentData.componentType,
        componentData.complexityLevel || 'intermediate',
        componentData.estimatedHours,
        componentData.fileSize,
        componentData.fileFormats || [],
        JSON.stringify(componentData.dependencies || {}),
        componentData.pricingType || 'free',
        componentData.basePrice || 0,
        componentData.currency || 'USD',
        componentData.licenseType || 'MIT',
        componentData.commercialUse ?? true,
        componentData.redistribution ?? false,
        JSON.stringify(componentData.subscriptionTiers || []),
        componentData.previewImages || [],
        componentData.documentationUrl,
        componentData.demoUrl,
        componentData.sourceCodeUrl,
        componentData.downloadUrl,
        componentData.filePath,
        componentData.checksum,
        componentData.status || 'draft',
        componentData.isPublished ?? false,
        componentData.isFeatured ?? false,
        componentData.isPremium ?? false,
        componentData.seoTitle,
        componentData.seoDescription,
        componentData.keywords || [],
        JSON.stringify(componentData.compatibility || {}),
        JSON.stringify(componentData.requirements || {}),
        JSON.stringify(componentData.changelog || []),
        JSON.stringify(componentData.screenshots || []),
        now,
        now
      ];
      
      const result = await client.query(query, values);
      
      await client.query('COMMIT');
      
      logger.info(`Created component: ${componentData.name} (${componentId})`);
      return this.mapDbResultToComponent(result.rows[0]);
      
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error creating component:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Advanced search with filtering and relevance scoring
   */
  async searchComponents(filters: SearchFilters = {}): Promise<{
    components: Component[];
    total: number;
    page: number;
    totalPages: number;
    facets: {
      categories: Array<{ id: string; name: string; count: number }>;
      tags: Array<{ name: string; count: number }>;
      technologies: Array<{ name: string; count: number }>;
      priceRanges: Array<{ min: number; max: number; count: number }>;
    };
  }> {
    const {
      query,
      categoryId,
      tags,
      technologies,
      pricingType,
      complexityLevel,
      minRating,
      maxPrice,
      licenseType,
      commercialUse,
      featured,
      sortBy = 'relevance',
      sortOrder = 'desc',
      limit = 20,
      offset = 0
    } = filters;

    // Build main search query
    let searchQuery = `
      SELECT 
        c.*,
        sc.name as category_name,
        sp.business_name as seller_name,
        sp.verification_status as seller_verification,
        cr.average_rating,
        cr.total_ratings,
        -- Relevance scoring
        CASE 
          WHEN $1 IS NOT NULL THEN
            ts_rank(to_tsvector('english', c.name || ' ' || c.short_description || ' ' || COALESCE(c.long_description, '')), plainto_tsquery('english', $1)) +
            CASE WHEN c.name ILIKE '%' || $1 || '%' THEN 0.5 ELSE 0 END +
            CASE WHEN c.tags && ARRAY[$1] THEN 0.3 ELSE 0 END
          ELSE 0
        END as relevance_score
      FROM components c
      JOIN component_categories sc ON c.category_id = sc.id
      JOIN seller_profiles sp ON c.seller_id = sp.id
      LEFT JOIN component_ratings cr ON c.id = cr.component_id
      WHERE c.is_published = true AND c.status = 'approved' AND sp.is_active = true
    `;

    const params: any[] = [];
    let paramCount = 1;

    // Add search query parameter
    if (query) {
      params.push(query);
      paramCount++;
    }

    // Apply filters
    if (categoryId) {
      searchQuery += ` AND c.category_id = $${paramCount}`;
      params.push(categoryId);
      paramCount++;
    }

    if (tags && tags.length > 0) {
      searchQuery += ` AND c.tags && $${paramCount}`;
      params.push(tags);
      paramCount++;
    }

    if (technologies && technologies.length > 0) {
      searchQuery += ` AND c.technologies && $${paramCount}`;
      params.push(technologies);
      paramCount++;
    }

    if (pricingType) {
      searchQuery += ` AND c.pricing_type = $${paramCount}`;
      params.push(pricingType);
      paramCount++;
    }

    if (complexityLevel) {
      searchQuery += ` AND c.complexity_level = $${paramCount}`;
      params.push(complexityLevel);
      paramCount++;
    }

    if (minRating !== undefined) {
      searchQuery += ` AND COALESCE(cr.average_rating, 0) >= $${paramCount}`;
      params.push(minRating);
      paramCount++;
    }

    if (maxPrice !== undefined) {
      searchQuery += ` AND c.base_price <= $${paramCount}`;
      params.push(maxPrice);
      paramCount++;
    }

    if (licenseType) {
      searchQuery += ` AND c.license_type = $${paramCount}`;
      params.push(licenseType);
      paramCount++;
    }

    if (commercialUse !== undefined) {
      searchQuery += ` AND c.commercial_use = $${paramCount}`;
      params.push(commercialUse);
      paramCount++;
    }

    if (featured !== undefined) {
      searchQuery += ` AND c.is_featured = $${paramCount}`;
      params.push(featured);
      paramCount++;
    }

    // Add sorting
    const sortMap = {
      'name': 'c.name',
      'rating': 'COALESCE(cr.average_rating, 0)',
      'downloads': 'c.total_downloads',
      'price': 'c.base_price',
      'recent': 'c.created_at',
      'relevance': 'relevance_score'
    };

    const sortColumn = sortMap[sortBy] || 'relevance_score';
    searchQuery += ` ORDER BY ${sortColumn} ${sortOrder.toUpperCase()}`;

    // Add pagination
    searchQuery += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    // Get total count
    let countQuery = `
      SELECT COUNT(DISTINCT c.id) as total
      FROM components c
      JOIN component_categories sc ON c.category_id = sc.id
      JOIN seller_profiles sp ON c.seller_id = sp.id
      LEFT JOIN component_ratings cr ON c.id = cr.component_id
      WHERE c.is_published = true AND c.status = 'approved' AND sp.is_active = true
    `;

    const countParams = [...params.slice(0, paramCount - 2)]; // Remove limit and offset
    const countResult = await this.pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    // Execute main query
    const result = await this.pool.query(searchQuery, params);
    const components = result.rows.map(row => ({
      ...this.mapDbResultToComponent(row),
      categoryName: row.category_name,
      sellerName: row.seller_name,
      sellerVerification: row.seller_verification,
      averageRating: parseFloat(row.average_rating) || 0,
      totalRatings: parseInt(row.total_ratings) || 0,
      relevanceScore: parseFloat(row.relevance_score) || 0
    }));

    // Get facets for filtering UI
    const facets = await this.getSearchFacets(filters);

    const totalPages = Math.ceil(total / limit);

    return {
      components,
      total,
      page: Math.floor(offset / limit) + 1,
      totalPages,
      facets
    };
  }

  /**
   * Get search facets for filter UI
   */
  private async getSearchFacets(filters: SearchFilters) {
    // Base query for facets
    let baseQuery = `
      FROM components c
      JOIN component_categories sc ON c.category_id = sc.id
      JOIN seller_profiles sp ON c.seller_id = sp.id
      LEFT JOIN component_ratings cr ON c.id = cr.component_id
      WHERE c.is_published = true AND c.status = 'approved' AND sp.is_active = true
    `;

    // Categories facet
    const categoriesQuery = `
      SELECT sc.id, sc.name, COUNT(*) as count
      ${baseQuery}
      GROUP BY sc.id, sc.name
      ORDER BY count DESC
      LIMIT 10
    `;
    const categoriesResult = await this.pool.query(categoriesQuery);

    // Tags facet
    const tagsQuery = `
      SELECT tag, COUNT(*) as count
      (
        SELECT UNNEST(tags) as tag
        FROM components c
        WHERE c.is_published = true AND c.status = 'approved'
      ) tags
      GROUP BY tag
      ORDER BY count DESC
      LIMIT 20
    `;
    const tagsResult = await this.pool.query(tagsQuery);

    // Technologies facet
    const technologiesQuery = `
      SELECT tech, COUNT(*) as count
      (
        SELECT UNNEST(technologies) as tech
        FROM components c
        WHERE c.is_published = true AND c.status = 'approved'
      ) technologies
      GROUP BY tech
      ORDER BY count DESC
      LIMIT 15
    `;
    const technologiesResult = await this.pool.query(technologiesQuery);

    // Price ranges facet
    const priceRangesQuery = `
      SELECT 
        CASE 
          WHEN base_price = 0 THEN 0
          WHEN base_price <= 10 THEN 10
          WHEN base_price <= 50 THEN 50
          WHEN base_price <= 100 THEN 100
          ELSE 1000
        END as max_price,
        COUNT(*) as count
      FROM components c
      WHERE c.is_published = true AND c.status = 'approved'
      GROUP BY max_price
      ORDER BY max_price
    `;
    const priceRangesResult = await this.pool.query(priceRangesQuery);

    return {
      categories: categoriesResult.rows,
      tags: tagsResult.rows.map(row => ({ name: row.tag, count: parseInt(row.count) })),
      technologies: technologiesResult.rows.map(row => ({ name: row.tech, count: parseInt(row.count) })),
      priceRanges: priceRangesResult.rows.map(row => ({
        min: row.max_price === 10 ? 0 : row.max_price - 50,
        max: row.max_price,
        count: parseInt(row.count)
      }))
    };
  }

  /**
   * Get component by ID with full details
   */
  async getComponentById(componentId: string, userId?: string): Promise<Component | null> {
    const query = `
      SELECT 
        c.*,
        sc.name as category_name,
        sp.business_name as seller_name,
        sp.verification_status as seller_verification,
        sp.profile_image_url as seller_image,
        cr.average_rating,
        cr.total_ratings,
        cr.five_star,
        cr.four_star,
        cr.three_star,
        cr.two_star,
        cr.one_star,
        CASE WHEN $2 IS NOT NULL AND cf.id IS NOT NULL THEN true ELSE false END as is_favorited,
        CASE WHEN $2 IS NOT NULL AND cl.id IS NOT NULL THEN true ELSE false END as is_liked
      FROM components c
      JOIN component_categories sc ON c.category_id = sc.id
      JOIN seller_profiles sp ON c.seller_id = sp.id
      LEFT JOIN component_ratings cr ON c.id = cr.component_id
      LEFT JOIN component_favorites cf ON c.id = cf.component_id AND cf.user_id = $2
      LEFT JOIN component_likes cl ON c.id = cl.component_id AND cl.user_id = $2
      WHERE c.id = $1 AND c.is_published = true AND c.status = 'approved'
    `;

    const result = await this.pool.query(query, [componentId, userId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      ...this.mapDbResultToComponent(row),
      categoryName: row.category_name,
      sellerName: row.seller_name,
      sellerVerification: row.seller_verification,
      sellerImage: row.seller_image,
      averageRating: parseFloat(row.average_rating) || 0,
      totalRatings: parseInt(row.total_ratings) || 0,
      ratingDistribution: {
        five: parseInt(row.five_star) || 0,
        four: parseInt(row.four_star) || 0,
        three: parseInt(row.three_star) || 0,
        two: parseInt(row.two_star) || 0,
        one: parseInt(row.one_star) || 0
      },
      isFavorited: row.is_favorited,
      isLiked: row.is_liked
    };
  }

  /**
   * Submit a review for a component
   */
  async submitReview(reviewData: Partial<ComponentReview>): Promise<ComponentReview> {
    const query = `
      INSERT INTO component_reviews (
        id, component_id, user_id, rating, title, content, pros, cons,
        is_verified_purchase, moderation_status, helpful_votes, unhelpful_votes,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;

    const values = [
      uuidv4(),
      reviewData.componentId,
      reviewData.userId,
      reviewData.rating,
      reviewData.title,
      reviewData.content,
      reviewData.pros || [],
      reviewData.cons || [],
      reviewData.isVerifiedPurchase ?? false,
      reviewData.moderationStatus || 'pending',
      reviewData.helpfulVotes || 0,
      reviewData.unhelpfulVotes || 0,
      new Date(),
      new Date()
    ];

    const result = await this.pool.query(query, values);
    return this.mapDbResultToReview(result.rows[0]);
  }

  /**
   * Get reviews for a component
   */
  async getComponentReviews(componentId: string, options: {
    limit?: number;
    offset?: number;
    rating?: number;
    verified?: boolean;
    sortBy?: 'recent' | 'rating' | 'helpful';
  } = {}): Promise<{ reviews: ComponentReview[], total: number }> {
    const { limit = 10, offset = 0, rating, verified, sortBy = 'recent' } = options;

    let query = `
      SELECT r.*, u.name as user_name, u.avatar_url as user_avatar
      FROM component_reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.component_id = $1 AND r.moderation_status = 'approved'
    `;

    const params: any[] = [componentId];
    let paramCount = 2;

    if (rating) {
      query += ` AND r.rating = $${paramCount}`;
      params.push(rating);
      paramCount++;
    }

    if (verified !== undefined) {
      query += ` AND r.is_verified_purchase = $${paramCount}`;
      params.push(verified);
      paramCount++;
    }

    const sortColumnMap = {
      'recent': 'r.created_at DESC',
      'rating': 'r.rating DESC',
      'helpful': 'r.helpful_votes DESC'
    };

    query += ` ORDER BY ${sortColumnMap[sortBy] || sortColumnMap.recent}`;
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await this.pool.query(query, params);
    const reviews = result.rows.map(row => ({
      ...this.mapDbResultToReview(row),
      userName: row.user_name,
      userAvatar: row.user_avatar
    }));

    const countQuery = `
      SELECT COUNT(*) as total 
      FROM component_reviews 
      WHERE component_id = $1 AND moderation_status = 'approved'
    `;
    const countResult = await this.pool.query(countQuery, [componentId]);
    const total = parseInt(countResult.rows[0].total);

    return { reviews, total };
  }

  /**
   * Create or update seller profile
   */
  async createOrUpdateSellerProfile(profileData: Partial<SellerProfile>): Promise<SellerProfile> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Check if profile exists
      const existingQuery = 'SELECT id FROM seller_profiles WHERE user_id = $1';
      const existingResult = await client.query(existingQuery, [profileData.userId]);
      
      if (existingResult.rows.length > 0) {
        // Update existing profile
        const profileId = existingResult.rows[0].id;
        const query = `
          UPDATE seller_profiles SET
            business_name = $1, description = $2, website_url = $3, email = $4,
            phone = $5, address = $6, tax_id = $7, profile_image_url = $8,
            social_links = $9, updated_at = NOW()
          WHERE id = $10
          RETURNING *
        `;
        
        const values = [
          profileData.businessName,
          profileData.description,
          profileData.websiteUrl,
          profileData.email,
          profileData.phone,
          profileData.address,
          profileData.taxId,
          profileData.profileImageUrl,
          JSON.stringify(profileData.socialLinks || {}),
          profileId
        ];
        
        const result = await client.query(query, values);
        await client.query('COMMIT');
        return this.mapDbResultToSellerProfile(result.rows[0]);
      } else {
        // Create new profile
        const profileId = uuidv4();
        const query = `
          INSERT INTO seller_profiles (
            id, user_id, business_name, description, website_url, email, phone,
            address, tax_id, profile_image_url, social_links, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
          RETURNING *
        `;
        
        const values = [
          profileId,
          profileData.userId,
          profileData.businessName,
          profileData.description,
          profileData.websiteUrl,
          profileData.email,
          profileData.phone,
          profileData.address,
          profileData.taxId,
          profileData.profileImageUrl,
          JSON.stringify(profileData.socialLinks || {}),
          new Date(),
          new Date()
        ];
        
        const result = await client.query(query, values);
        await client.query('COMMIT');
        return this.mapDbResultToSellerProfile(result.rows[0]);
      }
      
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error creating/updating seller profile:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get seller profile with stats
   */
  async getSellerProfile(sellerId: string): Promise<SellerProfile | null> {
    const query = `
      SELECT 
        sp.*,
        COUNT(DISTINCT c.id) as total_components,
        COUNT(DISTINCT CASE WHEN c.is_published = true THEN c.id END) as published_components,
        SUM(c.total_downloads) as total_component_downloads,
        SUM(c.total_revenue) as total_component_revenue
      FROM seller_profiles sp
      LEFT JOIN components c ON sp.id = c.seller_id
      WHERE sp.id = $1
      GROUP BY sp.id
    `;

    const result = await this.pool.query(query, [sellerId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      ...this.mapDbResultToSellerProfile(row),
      totalComponents: parseInt(row.total_components) || 0,
      publishedComponents: parseInt(row.published_components) || 0,
      totalComponentDownloads: parseInt(row.total_component_downloads) || 0,
      totalComponentRevenue: parseFloat(row.total_component_revenue) || 0
    };
  }

  /**
   * Process component purchase
   */
  async purchaseComponent(purchaseData: PurchaseData): Promise<any> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get component details
      const componentQuery = 'SELECT * FROM components WHERE id = $1 AND is_published = true';
      const componentResult = await client.query(componentQuery, [purchaseData.componentId]);
      
      if (componentResult.rows.length === 0) {
        throw new Error('Component not found or not available for purchase');
      }
      
      const component = componentResult.rows[0];
      
      // Create purchase record
      const purchaseId = uuidv4();
      const purchaseQuery = `
        INSERT INTO component_purchases (
          id, component_id, buyer_id, seller_id, version, amount, currency,
          payment_method, payment_status, license_key, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *
      `;
      
      const values = [
        purchaseId,
        purchaseData.componentId,
        purchaseData.buyerId,
        component.seller_id,
        component.version,
        purchaseData.amount,
        purchaseData.currency || 'USD',
        purchaseData.paymentMethod || 'unknown',
        'completed',
        purchaseData.licenseKey || this.generateLicenseKey(),
        new Date(),
        new Date()
      ];
      
      const purchaseResult = await client.query(purchaseQuery, values);
      
      // Update seller revenue
      const updateSellerQuery = `
        UPDATE seller_profiles SET
          total_sales = total_sales + 1,
          total_revenue = total_revenue + $1,
          updated_at = NOW()
        WHERE id = $2
      `;
      
      await client.query(updateSellerQuery, [purchaseData.amount, component.seller_id]);
      
      // Update component revenue
      const updateComponentQuery = `
        UPDATE components SET
          total_revenue = total_revenue + $1,
          updated_at = NOW()
        WHERE id = $2
      `;
      
      await client.query(updateComponentQuery, [purchaseData.amount, purchaseData.componentId]);
      
      await client.query('COMMIT');
      
      logger.info(`Component purchased: ${purchaseData.componentId} by ${purchaseData.buyerId}`);
      return this.mapDbResultToPurchase(purchaseResult.rows[0]);
      
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error purchasing component:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Track component download
   */
  async trackDownload(componentId: string, userId?: string, options: {
    purchaseId?: string;
    version?: string;
    ipAddress?: string;
    userAgent?: string;
    referrer?: string;
  } = {}): Promise<void> {
    const query = `
      INSERT INTO component_downloads (
        id, component_id, user_id, purchase_id, version, ip_address,
        user_agent, referrer, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;

    const values = [
      uuidv4(),
      componentId,
      userId,
      options.purchaseId,
      options.version || '1.0.0',
      options.ipAddress,
      options.userAgent,
      options.referrer,
      new Date()
    ];

    await this.pool.query(query, values);

    // Update view count if not a download (just viewing)
    if (!userId && !options.purchaseId) {
      await this.pool.query(
        'UPDATE components SET view_count = view_count + 1 WHERE id = $1',
        [componentId]
      );
    }
  }

  /**
   * Generate personalized recommendations
   */
  async generateRecommendations(userId: string, limit: number = 10): Promise<any[]> {
    // Get user's download and purchase history
    const historyQuery = `
      SELECT DISTINCT c.category_id, c.component_type, c.tags, c.technologies
      FROM component_downloads cd
      JOIN components c ON cd.component_id = c.id
      WHERE cd.user_id = $1 AND c.is_published = true
      ORDER BY cd.created_at DESC
      LIMIT 50;
    `;

    const historyResult = await this.pool.query(historyQuery, [userId]);
    const userHistory = historyResult.rows;

    if (userHistory.length === 0) {
      // New user - return popular components
      const popularQuery = `
        SELECT 
          c.id,
          c.name,
          c.short_description,
          c.preview_images,
          c.base_price,
          c.rating,
          c.total_downloads,
          sc.name as category_name,
          sp.business_name as seller_name,
          0.5 as score,
          'Popular component' as reason
        FROM components c
        JOIN component_categories sc ON c.category_id = sc.id
        JOIN seller_profiles sp ON c.seller_id = sp.id
        WHERE c.is_published = true AND c.status = 'approved'
        ORDER BY c.total_downloads DESC, c.rating DESC
        LIMIT $1;
      `;
      
      const popularResult = await this.pool.query(popularQuery, [limit]);
      return popularResult.rows;
    }

    // Generate recommendations based on user history
    const categoryFrequency: Record<string, number> = {};
    const tagFrequency: Record<string, number> = {};
    const techFrequency: Record<string, number> = {};

    userHistory.forEach(row => {
      categoryFrequency[row.category_id] = (categoryFrequency[row.category_id] || 0) + 1;
      row.tags?.forEach((tag: string) => {
        tagFrequency[tag] = (tagFrequency[tag] || 0) + 1;
      });
      row.technologies?.forEach((tech: string) => {
        techFrequency[tech] = (techFrequency[tech] || 0) + 1;
      });
    });

    // Get recommended components
    const recommendations: any[] = [];

    // Category-based recommendations
    for (const [categoryId, frequency] of Object.entries(categoryFrequency)) {
      if (frequency >= 2) {
        const categoryQuery = `
          SELECT 
            c.id,
            c.name,
            c.short_description,
            c.preview_images,
            c.base_price,
            c.rating,
            c.total_downloads,
            sc.name as category_name,
            sp.business_name as seller_name,
            0.8 as score,
            $1 as weight
          FROM components c
          JOIN component_categories sc ON c.category_id = sc.id
          JOIN seller_profiles sp ON c.seller_id = sp.id
          WHERE c.category_id = $2 
            AND c.is_published = true 
            AND c.status = 'approved'
            AND c.id NOT IN (
              SELECT DISTINCT cd.component_id 
              FROM component_downloads cd 
              WHERE cd.user_id = $3
            )
          ORDER BY c.rating DESC, c.total_downloads DESC
          LIMIT $4;
        `;

        const categoryResult = await this.pool.query(categoryQuery, [
          frequency,
          categoryId,
          userId,
          Math.ceil(limit / 3)
        ]);

        recommendations.push(...categoryResult.rows);
      }
    }

    // Tag-based recommendations
    for (const [tag, frequency] of Object.entries(tagFrequency)) {
      if (frequency >= 2) {
        const tagQuery = `
          SELECT 
            c.id,
            c.name,
            c.short_description,
            c.preview_images,
            c.base_price,
            c.rating,
            c.total_downloads,
            sc.name as category_name,
            sp.business_name as seller_name,
            0.6 as score,
            $1 as weight
          FROM components c
          JOIN component_categories sc ON c.category_id = sc.id
          JOIN seller_profiles sp ON c.seller_id = sp.id
          WHERE $2 = ANY(c.tags)
            AND c.is_published = true 
            AND c.status = 'approved'
            AND c.id NOT IN (
              SELECT DISTINCT cd.component_id 
              FROM component_downloads cd 
              WHERE cd.user_id = $3
            )
          ORDER BY c.rating DESC, c.total_downloads DESC
          LIMIT $4;
        `;

        const tagResult = await this.pool.query(tagQuery, [
          frequency,
          tag,
          userId,
          Math.ceil(limit / 3)
        ]);

        recommendations.push(...tagResult.rows);
      }
    }

    // Sort by score and return top recommendations
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  /**
   * Get marketplace analytics for admin dashboard
   */
  async getMarketplaceAnalytics(options: {
    startDate?: Date;
    endDate?: Date;
    period?: 'day' | 'week' | 'month';
  } = {}): Promise<any> {
    const { startDate, endDate, period = 'month' } = options;
    
    const dateFilter = this.buildDateFilter(startDate, endDate, period);

    // Overview metrics
    const overviewQuery = `
      SELECT 
        COUNT(DISTINCT c.id) as total_components,
        COUNT(DISTINCT sp.id) as total_sellers,
        COUNT(DISTINCT CASE WHEN c.is_published = true THEN c.id END) as published_components,
        COUNT(DISTINCT CASE WHEN c.is_featured = true THEN c.id END) as featured_components,
        SUM(c.total_downloads) as total_downloads,
        SUM(c.total_revenue) as total_revenue,
        AVG(c.rating) as average_rating,
        COUNT(DISTINCT r.id) as total_reviews
      FROM components c
      JOIN seller_profiles sp ON c.seller_id = sp.id
      LEFT JOIN component_reviews r ON c.id = r.component_id AND r.moderation_status = 'approved'
      WHERE c.created_at >= $1 ${dateFilter}
    `;

    const overviewResult = await this.pool.query(overviewQuery, [startDate]);

    // Time series data
    const timeSeriesQuery = `
      SELECT 
        DATE_TRUNC($3, created_at) as period,
        COUNT(*) as new_components,
        SUM(total_downloads) as downloads,
        SUM(total_revenue) as revenue
      FROM components
      WHERE created_at >= $1 ${dateFilter}
      GROUP BY DATE_TRUNC($3, created_at)
      ORDER BY period
    `;

    const timeSeriesResult = await this.pool.query(timeSeriesQuery, [startDate, endDate, period]);

    // Top categories
    const categoriesQuery = `
      SELECT 
        sc.name,
        COUNT(c.id) as component_count,
        SUM(c.total_downloads) as total_downloads,
        AVG(c.rating) as avg_rating
      FROM component_categories sc
      LEFT JOIN components c ON sc.id = c.category_id
      GROUP BY sc.id, sc.name
      ORDER BY component_count DESC
      LIMIT 10
    `;

    const categoriesResult = await this.pool.query(categoriesQuery);

    // Top sellers
    const sellersQuery = `
      SELECT 
        sp.business_name,
        sp.verification_status,
        COUNT(c.id) as component_count,
        SUM(c.total_downloads) as total_downloads,
        SUM(c.total_revenue) as total_revenue,
        AVG(c.rating) as avg_rating
      FROM seller_profiles sp
      LEFT JOIN components c ON sp.id = c.seller_id
      GROUP BY sp.id, sp.business_name, sp.verification_status
      ORDER BY total_revenue DESC
      LIMIT 10
    `;

    const sellersResult = await this.pool.query(sellersQuery);

    return {
      overview: {
        totalComponents: parseInt(overviewResult.rows[0].total_components) || 0,
        totalSellers: parseInt(overviewResult.rows[0].total_sellers) || 0,
        publishedComponents: parseInt(overviewResult.rows[0].published_components) || 0,
        featuredComponents: parseInt(overviewResult.rows[0].featured_components) || 0,
        totalDownloads: parseInt(overviewResult.rows[0].total_downloads) || 0,
        totalRevenue: parseFloat(overviewResult.rows[0].total_revenue) || 0,
        averageRating: parseFloat(overviewResult.rows[0].average_rating) || 0,
        totalReviews: parseInt(overviewResult.rows[0].total_reviews) || 0
      },
      timeSeries: timeSeriesResult.rows.map(row => ({
        period: row.period,
        newComponents: parseInt(row.new_components) || 0,
        downloads: parseInt(row.downloads) || 0,
        revenue: parseFloat(row.revenue) || 0
      })),
      categories: categoriesResult.rows.map(row => ({
        name: row.name,
        componentCount: parseInt(row.component_count) || 0,
        totalDownloads: parseInt(row.total_downloads) || 0,
        averageRating: parseFloat(row.avg_rating) || 0
      })),
      topSellers: sellersResult.rows.map(row => ({
        businessName: row.business_name,
        verificationStatus: row.verification_status,
        componentCount: parseInt(row.component_count) || 0,
        totalDownloads: parseInt(row.total_downloads) || 0,
        totalRevenue: parseFloat(row.total_revenue) || 0,
        averageRating: parseFloat(row.avg_rating) || 0
      }))
    };
  }

  /**
   * Get featured components
   */
  async getFeaturedComponents(limit: number = 12): Promise<Component[]> {
    const query = `
      SELECT 
        c.*,
        sc.name as category_name,
        sp.business_name as seller_name,
        cr.average_rating,
        cr.total_ratings
      FROM components c
      JOIN component_categories sc ON c.category_id = sc.id
      JOIN seller_profiles sp ON c.seller_id = sp.id
      LEFT JOIN component_ratings cr ON c.id = cr.component_id
      WHERE c.is_featured = true AND c.is_published = true AND c.status = 'approved'
      ORDER BY c.rating DESC, c.total_downloads DESC
      LIMIT $1
    `;

    const result = await this.pool.query(query, [limit]);
    return result.rows.map(row => ({
      ...this.mapDbResultToComponent(row),
      categoryName: row.category_name,
      sellerName: row.seller_name,
      averageRating: parseFloat(row.average_rating) || 0,
      totalRatings: parseInt(row.total_ratings) || 0
    }));
  }

  /**
   * Get popular components
   */
  async getPopularComponents(limit: number = 12): Promise<Component[]> {
    const query = `
      SELECT 
        c.*,
        sc.name as category_name,
        sp.business_name as seller_name,
        cr.average_rating,
        cr.total_ratings
      FROM components c
      JOIN component_categories sc ON c.category_id = sc.id
      JOIN seller_profiles sp ON c.seller_id = sp.id
      LEFT JOIN component_ratings cr ON c.id = cr.component_id
      WHERE c.is_published = true AND c.status = 'approved'
      ORDER BY c.monthly_downloads DESC, c.total_downloads DESC
      LIMIT $1
    `;

    const result = await this.pool.query(query, [limit]);
    return result.rows.map(row => ({
      ...this.mapDbResultToComponent(row),
      categoryName: row.category_name,
      sellerName: row.seller_name,
      averageRating: parseFloat(row.average_rating) || 0,
      totalRatings: parseInt(row.total_ratings) || 0
    }));
  }

  /**
   * Get recent components
   */
  async getRecentComponents(limit: number = 12): Promise<Component[]> {
    const query = `
      SELECT 
        c.*,
        sc.name as category_name,
        sp.business_name as seller_name,
        cr.average_rating,
        cr.total_ratings
      FROM components c
      JOIN component_categories sc ON c.category_id = sc.id
      JOIN seller_profiles sp ON c.seller_id = sp.id
      LEFT JOIN component_ratings cr ON c.id = cr.component_id
      WHERE c.is_published = true AND c.status = 'approved'
      ORDER BY c.published_at DESC
      LIMIT $1
    `;

    const result = await this.pool.query(query, [limit]);
    return result.rows.map(row => ({
      ...this.mapDbResultToComponent(row),
      categoryName: row.category_name,
      sellerName: row.seller_name,
      averageRating: parseFloat(row.average_rating) || 0,
      totalRatings: parseInt(row.total_ratings) || 0
    }));
  }

  /**
   * Get all categories
   */
  async getCategories(): Promise<Array<{ id: string; name: string; description?: string; count: number }>> {
    const query = `
      SELECT 
        sc.*,
        COUNT(c.id) as component_count
      FROM component_categories sc
      LEFT JOIN components c ON sc.id = c.category_id AND c.is_published = true
      WHERE sc.is_active = true
      GROUP BY sc.id
      ORDER BY sc.sort_order, sc.name
    `;

    const result = await this.pool.query(query);
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      componentCount: parseInt(row.component_count) || 0
    }));
  }

  /**
   * Utility methods
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  private generateLicenseKey(): string {
    return 'COMP-' + Array.from({ length: 4 }, () => 
      Math.random().toString(36).substr(2, 4).toUpperCase()
    ).join('-');
  }

  private buildDateFilter(startDate?: Date, endDate?: Date, period?: string): string {
    if (!startDate && !endDate) return '';
    
    let filter = 'AND ';
    if (startDate && endDate) {
      filter += `created_at BETWEEN $1 AND $2`;
    } else if (startDate) {
      filter += `created_at >= $1`;
    } else if (endDate) {
      filter += `created_at <= $1`;
    }
    
    return filter;
  }

  private mapDbResultToComponent(row: any): Component {
    return {
      id: row.id,
      sellerId: row.seller_id,
      name: row.name,
      slug: row.slug,
      shortDescription: row.short_description,
      longDescription: row.long_description,
      categoryId: row.category_id,
      subcategory: row.subcategory,
      version: row.version,
      versionNotes: row.version_notes,
      tags: row.tags || [],
      technologies: row.technologies || [],
      languages: row.languages || [],
      frameworks: row.frameworks || [],
      componentType: row.component_type,
      complexityLevel: row.complexity_level,
      estimatedHours: row.estimated_hours,
      fileSize: row.file_size,
      fileFormats: row.file_formats || [],
      dependencies: typeof row.dependencies === 'string' ? JSON.parse(row.dependencies) : row.dependencies,
      pricingType: row.pricing_type,
      basePrice: parseFloat(row.base_price) || 0,
      currency: row.currency,
      licenseType: row.license_type,
      commercialUse: row.commercial_use,
      redistribution: row.redistribution,
      subscriptionTiers: typeof row.subscription_tiers === 'string' ? JSON.parse(row.subscription_tiers) : row.subscription_tiers,
      previewImages: row.preview_images || [],
      documentationUrl: row.documentation_url,
      demoUrl: row.demo_url,
      sourceCodeUrl: row.source_code_url,
      downloadUrl: row.download_url,
      filePath: row.file_path,
      checksum: row.checksum,
      status: row.status,
      approvalNotes: row.approval_notes,
      approvedAt: row.approved_at,
      approvedBy: row.approved_by,
      isPublished: row.is_published,
      publishedAt: row.published_at,
      isFeatured: row.is_featured,
      isPremium: row.is_premium,
      totalDownloads: row.total_downloads || 0,
      monthlyDownloads: row.monthly_downloads || 0,
      totalRevenue: parseFloat(row.total_revenue) || 0,
      rating: parseFloat(row.rating) || 0,
      totalReviews: row.total_reviews || 0,
      viewCount: row.view_count || 0,
      likeCount: row.like_count || 0,
      favoriteCount: row.favorite_count || 0,
      seoTitle: row.seo_title,
      seoDescription: row.seo_description,
      keywords: row.keywords || [],
      compatibility: typeof row.compatibility === 'string' ? JSON.parse(row.compatibility) : row.compatibility,
      requirements: typeof row.requirements === 'string' ? JSON.parse(row.requirements) : row.requirements,
      changelog: typeof row.changelog === 'string' ? JSON.parse(row.changelog) : row.changelog,
      screenshots: typeof row.screenshots === 'string' ? JSON.parse(row.screenshots) : row.screenshots,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      lastDownloadedAt: row.last_downloaded_at
    };
  }

  private mapDbResultToReview(row: any): ComponentReview {
    return {
      id: row.id,
      componentId: row.component_id,
      userId: row.user_id,
      rating: row.rating,
      title: row.title,
      content: row.content,
      pros: row.pros || [],
      cons: row.cons || [],
      isVerifiedPurchase: row.is_verified_purchase,
      verifiedBy: row.verified_by,
      verificationDate: row.verification_date,
      moderationStatus: row.moderation_status,
      moderationNotes: row.moderation_notes,
      moderatedBy: row.moderated_by,
      moderatedAt: row.moderated_at,
      helpfulVotes: row.helpful_votes || 0,
      unhelpfulVotes: row.unhelpful_votes || 0,
      replyContent: row.reply_content,
      replyBy: row.reply_by,
      replyAt: row.reply_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private mapDbResultToSellerProfile(row: any): SellerProfile {
    return {
      id: row.id,
      userId: row.user_id,
      businessName: row.business_name,
      description: row.description,
      websiteUrl: row.website_url,
      email: row.email,
      phone: row.phone,
      address: row.address,
      taxId: row.tax_id,
      verificationStatus: row.verification_status,
      verificationDocuments: typeof row.verification_documents === 'string' 
        ? JSON.parse(row.verification_documents) : row.verification_documents,
      verificationNotes: row.verification_notes,
      verifiedAt: row.verified_at,
      verifiedBy: row.verified_by,
      rating: parseFloat(row.rating) || 0,
      totalReviews: row.total_reviews || 0,
      totalSales: row.total_sales || 0,
      totalRevenue: parseFloat(row.total_revenue) || 0,
      profileImageUrl: row.profile_image_url,
      socialLinks: typeof row.social_links === 'string' ? JSON.parse(row.social_links) : row.social_links,
      isActive: row.is_active,
      isSuspended: row.is_suspended,
      suspensionReason: row.suspension_reason,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private mapDbResultToPurchase(row: any): any {
    return {
      id: row.id,
      componentId: row.component_id,
      buyerId: row.buyer_id,
      sellerId: row.seller_id,
      version: row.version,
      amount: parseFloat(row.amount),
      currency: row.currency,
      paymentMethod: row.payment_method,
      paymentStatus: row.payment_status,
      transactionId: row.transaction_id,
      licenseKey: row.license_key,
      downloadCount: row.download_count || 0,
      maxDownloads: row.max_downloads || 10,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}

export default MarketplaceService;