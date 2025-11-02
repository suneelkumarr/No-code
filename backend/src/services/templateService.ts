import { QueryBuilder } from 'knex';
import { DatabaseService } from './databaseService';
import { AnalyticsService } from './analyticsService';
import { AuditService } from './auditService';

export interface Template {
  id: string;
  name: string;
  slug: string;
  description?: string;
  long_description?: string;
  category_id: string;
  type: 'app' | 'workflow' | 'ui_kit' | 'dataset' | 'dashboard' | 'api' | 'model';
  version: string;
  tags: string[];
  preview_images: string[];
  demo_url?: string;
  download_url?: string;
  source_url?: string;
  documentation_url?: string;
  is_free: boolean;
  price: number;
  currency: string;
  license_type: string;
  author_id?: string;
  author_name: string;
  author_email?: string;
  author_website?: string;
  tech_stack: string[];
  dependencies: string[];
  min_platform_version?: string;
  requirements?: string;
  installation_type: 'one_click' | 'manual' | 'api' | 'docker';
  installation_config?: any;
  download_count: number;
  view_count: number;
  rating_average: number;
  rating_count: number;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'archived';
  is_featured: boolean;
  is_verified: boolean;
  seo_title?: string;
  seo_description?: string;
  seo_keywords: string[];
  template_data: any;
  sample_data?: any;
  created_at: Date;
  updated_at: Date;
  published_at?: Date;
}

export interface TemplateCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  parent_category_id?: string;
  sort_order: number;
  is_active: boolean;
}

export interface TemplateInstallation {
  id: string;
  template_id: string;
  user_id?: string;
  workspace_id?: string;
  installation_name?: string;
  status: 'installing' | 'installed' | 'failed' | 'uninstalled';
  installation_method: 'one_click' | 'manual' | 'api';
  custom_config?: any;
  deployed_url?: string;
  progress_percentage: number;
  current_step?: string;
  error_message?: string;
  installed_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface TemplateReview {
  id: string;
  template_id: string;
  user_id?: string;
  user_name: string;
  user_email?: string;
  rating: number;
  title?: string;
  comment?: string;
  is_verified_purchase: boolean;
  is_featured_review: boolean;
  helpful_votes: number;
  total_votes: number;
  status: 'pending' | 'approved' | 'rejected' | 'spam';
  created_at: Date;
  updated_at: Date;
}

export interface SearchFilters {
  category?: string;
  type?: string;
  tags?: string[];
  tech_stack?: string[];
  price_range?: [number, number];
  rating_min?: number;
  is_free?: boolean;
  is_featured?: boolean;
  sort_by?: 'newest' | 'popular' | 'rating' | 'downloads' | 'name';
  limit?: number;
  offset?: number;
}

export class TemplateService {
  private db: DatabaseService;
  private analyticsService: AnalyticsService;
  private auditService: AuditService;

  constructor() {
    this.db = new DatabaseService();
    this.analyticsService = new AnalyticsService();
    this.auditService = new AuditService();
  }

  // Template CRUD Operations
  async createTemplate(templateData: Partial<Template>): Promise<Template> {
    try {
      const template = await this.db('templates').insert(templateData).returning('*');
      
      await this.analyticsService.trackEvent({
        event_type: 'template_created',
        entity_type: 'template',
        entity_id: template[0].id,
        user_id: templateData.author_id,
        metadata: { template_type: templateData.type }
      });

      await this.auditService.log({
        action: 'create_template',
        entity_type: 'template',
        entity_id: template[0].id,
        user_id: templateData.author_id,
        details: { name: templateData.name, type: templateData.type }
      });

      return template[0];
    } catch (error) {
      throw new Error(`Failed to create template: ${error.message}`);
    }
  }

  async getTemplate(id: string): Promise<Template | null> {
    try {
      // Increment view count
      await this.db('templates')
        .where('id', id)
        .increment('view_count', 1);

      const template = await this.db('templates')
        .where('id', id)
        .first();

      if (template) {
        await this.analyticsService.trackEvent({
          event_type: 'template_viewed',
          entity_type: 'template',
          entity_id: id
        });
      }

      return template;
    } catch (error) {
      throw new Error(`Failed to get template: ${error.message}`);
    }
  }

  async getTemplateBySlug(slug: string): Promise<Template | null> {
    try {
      const template = await this.db('templates')
        .where('slug', slug)
        .first();

      if (template) {
        await this.analyticsService.trackEvent({
          event_type: 'template_viewed',
          entity_type: 'template',
          entity_id: template.id
        });
      }

      return template;
    } catch (error) {
      throw new Error(`Failed to get template by slug: ${error.message}`);
    }
  }

  async updateTemplate(id: string, updates: Partial<Template>): Promise<Template> {
    try {
      const template = await this.db('templates')
        .where('id', id)
        .update({ ...updates, updated_at: new Date() })
        .returning('*');

      await this.auditService.log({
        action: 'update_template',
        entity_type: 'template',
        entity_id: id,
        details: updates
      });

      return template[0];
    } catch (error) {
      throw new Error(`Failed to update template: ${error.message}`);
    }
  }

  async deleteTemplate(id: string): Promise<void> {
    try {
      await this.db.transaction(async (trx) => {
        // Delete related data
        await trx('template_reviews').where('template_id', id).del();
        await trx('template_analytics').where('template_id', id).del();
        await trx('template_recommendations').where('template_id', id).del();
        await trx('template_favorites').where('template_id', id).del();
        await trx('template_comments').where('template_id', id).del();
        await trx('template_installations').where('template_id', id).del();
        await trx('template_dependencies').where('template_id', id).del();
        
        // Delete template
        await trx('templates').where('id', id).del();
      });

      await this.auditService.log({
        action: 'delete_template',
        entity_type: 'template',
        entity_id: id
      });
    } catch (error) {
      throw new Error(`Failed to delete template: ${error.message}`);
    }
  }

  // Search and Discovery
  async searchTemplates(filters: SearchFilters): Promise<{ templates: Template[]; total: number }> {
    try {
      let query = this.db('templates')
        .where('status', 'approved');

      // Apply filters
      if (filters.category) {
        const category = await this.db('template_categories')
          .where('slug', filters.category)
          .first();
        if (category) {
          query = query.where('category_id', category.id);
        }
      }

      if (filters.type) {
        query = query.where('type', filters.type);
      }

      if (filters.tags && filters.tags.length > 0) {
        query = query.where('tags', '&&', filters.tags);
      }

      if (filters.tech_stack && filters.tech_stack.length > 0) {
        query = query.where('tech_stack', '&&', filters.tech_stack);
      }

      if (filters.is_free !== undefined) {
        query = query.where('is_free', filters.is_free);
      }

      if (filters.is_featured !== undefined) {
        query = query.where('is_featured', filters.is_featured);
      }

      if (filters.rating_min) {
        query = query.where('rating_average', '>=', filters.rating_min);
      }

      if (filters.price_range) {
        query = query.whereBetween('price', filters.price_range);
      }

      // Full-text search
      if (filters.tags?.length === 0) {
        const searchTerm = filters.category || filters.type || '';
        if (searchTerm) {
          query = query.whereRaw(
            "to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || COALESCE(long_description, '')) @@ plainto_tsquery('english', ?)",
            [searchTerm]
          );
        }
      }

      // Sorting
      switch (filters.sort_by) {
        case 'popular':
          query = query.orderBy('download_count', 'desc');
          break;
        case 'rating':
          query = query.orderBy('rating_average', 'desc');
          break;
        case 'downloads':
          query = query.orderBy('download_count', 'desc');
          break;
        case 'name':
          query = query.orderBy('name', 'asc');
          break;
        default:
          query = query.orderBy('created_at', 'desc');
      }

      // Pagination
      const limit = filters.limit || 20;
      const offset = filters.offset || 0;
      
      const templates = await query.limit(limit).offset(offset);
      const total = await query.clone().count('* as count').first();

      return {
        templates,
        total: total?.count || 0
      };
    } catch (error) {
      throw new Error(`Failed to search templates: ${error.message}`);
    }
  }

  async getFeaturedTemplates(limit: number = 10): Promise<Template[]> {
    try {
      return await this.db('templates')
        .where('status', 'approved')
        .where('is_featured', true)
        .orderBy('rating_average', 'desc')
        .orderBy('download_count', 'desc')
        .limit(limit);
    } catch (error) {
      throw new Error(`Failed to get featured templates: ${error.message}`);
    }
  }

  async getTrendingTemplates(limit: number = 10): Promise<Template[]> {
    try {
      // Get templates with highest recent download/view counts
      const templates = await this.db('templates')
        .where('status', 'approved')
        .orderBy('download_count', 'desc')
        .orderBy('view_count', 'desc')
        .limit(limit);

      return templates;
    } catch (error) {
      throw new Error(`Failed to get trending templates: ${error.message}`);
    }
  }

  async getSimilarTemplates(templateId: string, limit: number = 5): Promise<Template[]> {
    try {
      const template = await this.getTemplate(templateId);
      if (!template) return [];

      return await this.db('templates')
        .where('id', '!=', templateId)
        .where('status', 'approved')
        .where(function() {
          // Same category
          this.where('category_id', template.category_id)
            // Similar tags
            .orWhere('tags', '&&', template.tags)
            // Similar tech stack
            .orWhere('tech_stack', '&&', template.tech_stack);
        })
        .orderBy('rating_average', 'desc')
        .orderBy('download_count', 'desc')
        .limit(limit);
    } catch (error) {
      throw new Error(`Failed to get similar templates: ${error.message}`);
    }
  }

  // Categories
  async getCategories(): Promise<TemplateCategory[]> {
    try {
      return await this.db('template_categories')
        .where('is_active', true)
        .orderBy('sort_order', 'asc')
        .orderBy('name', 'asc');
    } catch (error) {
      throw new Error(`Failed to get categories: ${error.message}`);
    }
  }

  async createCategory(categoryData: Partial<TemplateCategory>): Promise<TemplateCategory> {
    try {
      const category = await this.db('template_categories').insert(categoryData).returning('*');
      return category[0];
    } catch (error) {
      throw new Error(`Failed to create category: ${error.message}`);
    }
  }

  // Installations
  async installTemplate(
    templateId: string,
    userId?: string,
    workspaceId?: string,
    config?: any
  ): Promise<TemplateInstallation> {
    try {
      const installation = await this.db('template_installations')
        .insert({
          template_id: templateId,
          user_id: userId,
          workspace_id: workspaceId,
          installation_name: config?.name,
          installation_method: config?.method || 'one_click',
          custom_config: config,
          status: 'installing',
          progress_percentage: 0,
          current_step: 'initializing'
        })
        .returning('*');

      // Start installation process (async)
      this.processInstallation(installation[0].id);

      return installation[0];
    } catch (error) {
      throw new Error(`Failed to start template installation: ${error.message}`);
    }
  }

  private async processInstallation(installationId: string): Promise<void> {
    try {
      const installation = await this.getInstallation(installationId);
      if (!installation) return;

      const template = await this.getTemplate(installation.template_id);
      if (!template) {
        await this.updateInstallationStatus(installationId, 'failed', 'Template not found');
        return;
      }

      const steps = [
        'downloading',
        'installing_dependencies',
        'configuring',
        'deploying',
        'finalizing'
      ];

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const progress = Math.round(((i + 1) / steps.length) * 100);

        await this.updateInstallationProgress(installationId, progress, step);

        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      // Installation completed
      await this.updateInstallationStatus(installationId, 'installed', 'Installation completed');
      await this.db('templates')
        .where('id', installation.template_id)
        .increment('download_count', 1);

      await this.analyticsService.trackEvent({
        event_type: 'template_installed',
        entity_type: 'template',
        entity_id: installation.template_id,
        user_id: installation.user_id
      });

    } catch (error) {
      await this.updateInstallationStatus(installationId, 'failed', error.message);
    }
  }

  async getInstallation(id: string): Promise<TemplateInstallation | null> {
    try {
      return await this.db('template_installations')
        .where('id', id)
        .first();
    } catch (error) {
      throw new Error(`Failed to get installation: ${error.message}`);
    }
  }

  async updateInstallationProgress(
    id: string,
    progress: number,
    currentStep: string
  ): Promise<void> {
    try {
      await this.db('template_installations')
        .where('id', id)
        .update({
          progress_percentage: progress,
          current_step: currentStep,
          updated_at: new Date()
        });
    } catch (error) {
      throw new Error(`Failed to update installation progress: ${error.message}`);
    }
  }

  async updateInstallationStatus(
    id: string,
    status: 'installing' | 'installed' | 'failed' | 'uninstalled',
    errorMessage?: string
  ): Promise<void> {
    try {
      const updates: any = {
        status,
        updated_at: new Date()
      };

      if (status === 'installed') {
        updates.installed_at = new Date();
        updates.progress_percentage = 100;
      }

      if (errorMessage) {
        updates.error_message = errorMessage;
      }

      await this.db('template_installations')
        .where('id', id)
        .update(updates);
    } catch (error) {
      throw new Error(`Failed to update installation status: ${error.message}`);
    }
  }

  async getUserInstallations(userId: string): Promise<TemplateInstallation[]> {
    try {
      return await this.db('template_installations as i')
        .join('templates as t', 'i.template_id', 't.id')
        .where('i.user_id', userId)
        .select(
          'i.*',
          't.name as template_name',
          't.slug as template_slug',
          't.preview_images',
          't.demo_url'
        )
        .orderBy('i.created_at', 'desc');
    } catch (error) {
      throw new Error(`Failed to get user installations: ${error.message}`);
    }
  }

  // Reviews and Ratings
  async addReview(reviewData: Partial<TemplateReview>): Promise<TemplateReview> {
    try {
      const review = await this.db('template_reviews')
        .insert(reviewData)
        .returning('*');

      // Update template rating
      await this.updateTemplateRating(reviewData.template_id!);

      return review[0];
    } catch (error) {
      throw new Error(`Failed to add review: ${error.message}`);
    }
  }

  async getTemplateReviews(templateId: string, limit: number = 20): Promise<TemplateReview[]> {
    try {
      return await this.db('template_reviews')
        .where('template_id', templateId)
        .where('status', 'approved')
        .orderBy('is_featured_review', 'desc')
        .orderBy('created_at', 'desc')
        .limit(limit);
    } catch (error) {
      throw new Error(`Failed to get template reviews: ${error.message}`);
    }
  }

  private async updateTemplateRating(templateId: string): Promise<void> {
    try {
      const stats = await this.db('template_reviews')
        .where('template_id', templateId)
        .where('status', 'approved')
        .avg('rating as average')
        .count('* as count')
        .first();

      if (stats) {
        await this.db('templates')
          .where('id', templateId)
          .update({
            rating_average: parseFloat(stats.average) || 0,
            rating_count: parseInt(stats.count) || 0,
            updated_at: new Date()
          });
      }
    } catch (error) {
      throw new Error(`Failed to update template rating: ${error.message}`);
    }
  }

  // Analytics
  async getTemplateAnalytics(templateId: string, dateRange?: { start: Date; end: Date }) {
    try {
      let query = this.db('template_analytics')
        .where('template_id', templateId);

      if (dateRange) {
        query = query.whereBetween('date', [dateRange.start, dateRange.end]);
      }

      const analytics = await query
        .orderBy('date', 'desc')
        .limit(30);

      const totals = await query.clone()
        .sum('views as total_views')
        .sum('downloads as total_downloads')
        .sum('installations as total_installations')
        .sum('revenue as total_revenue')
        .first();

      return {
        daily: analytics,
        totals: {
          views: totals?.total_views || 0,
          downloads: totals?.total_downloads || 0,
          installations: totals?.total_installations || 0,
          revenue: totals?.total_revenue || 0
        }
      };
    } catch (error) {
      throw new Error(`Failed to get template analytics: ${error.message}`);
    }
  }

  async trackDownload(templateId: string, userId?: string): Promise<void> {
    try {
      await this.analyticsService.trackEvent({
        event_type: 'template_downloaded',
        entity_type: 'template',
        entity_id: templateId,
        user_id: userId
      });
    } catch (error) {
      throw new Error(`Failed to track download: ${error.message}`);
    }
  }

  // Recommendations
  async getPersonalizedRecommendations(userId: string, limit: number = 10): Promise<Template[]> {
    try {
      // Get user behavior-based recommendations
      const recommendations = await this.db('template_recommendations as r')
        .join('templates as t', 'r.template_id', 't.id')
        .where('r.user_id', userId)
        .where('r.recommendation_type', 'personalized')
        .where('r.expires_at', '>', new Date())
        .orderBy('r.score', 'desc')
        .limit(limit)
        .select('t.*');

      return recommendations;
    } catch (error) {
      throw new Error(`Failed to get personalized recommendations: ${error.message}`);
    }
  }

  async generateRecommendations(): Promise<void> {
    try {
      // This would implement ML-based recommendation generation
      // For now, we'll use content-based recommendations
      const templates = await this.db('templates').where('status', 'approved');
      
      for (const template of templates) {
        const similar = await this.getSimilarTemplates(template.id, 5);
        
        for (const similarTemplate of similar) {
          await this.db('template_recommendations')
            .insert({
              template_id: similarTemplate.id,
              recommendation_type: 'similar',
              reason: `Similar to ${template.name}`,
              score: 0.8,
              expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
            });
        }
      }
    } catch (error) {
      throw new Error(`Failed to generate recommendations: ${error.message}`);
    }
  }

  // Favorites
  async addToFavorites(userId: string, templateId: string): Promise<void> {
    try {
      await this.db('template_favorites')
        .insert({ user_id: userId, template_id: templateId });
    } catch (error) {
      throw new Error(`Failed to add to favorites: ${error.message}`);
    }
  }

  async removeFromFavorites(userId: string, templateId: string): Promise<void> {
    try {
      await this.db('template_favorites')
        .where('user_id', userId)
        .where('template_id', templateId)
        .del();
    } catch (error) {
      throw new Error(`Failed to remove from favorites: ${error.message}`);
    }
  }

  async getUserFavorites(userId: string): Promise<Template[]> {
    try {
      return await this.db('template_favorites as f')
        .join('templates as t', 'f.template_id', 't.id')
        .where('f.user_id', userId)
        .select('t.*')
        .orderBy('f.created_at', 'desc');
    } catch (error) {
      throw new Error(`Failed to get user favorites: ${error.message}`);
    }
  }

  // Comments
  async addComment(commentData: {
    template_id: string;
    user_id?: string;
    user_name: string;
    user_email?: string;
    content: string;
    parent_comment_id?: string;
  }): Promise<any> {
    try {
      const comment = await this.db('template_comments').insert(commentData).returning('*');
      return comment[0];
    } catch (error) {
      throw new Error(`Failed to add comment: ${error.message}`);
    }
  }

  async getTemplateComments(templateId: string): Promise<any[]> {
    try {
      return await this.db('template_comments')
        .where('template_id', templateId)
        .where('status', 'approved')
        .whereNull('parent_comment_id')
        .orderBy('created_at', 'desc')
        .select('*');
    } catch (error) {
      throw new Error(`Failed to get template comments: ${error.message}`);
    }
  }

  // Export and Sharing
  async exportTemplate(templateId: string, format: 'json' | 'zip'): Promise<string> {
    try {
      const template = await this.getTemplate(templateId);
      if (!template) throw new Error('Template not found');

      // This would generate the template export
      // For now, return a mock export URL
      return `/exports/${templateId}.${format}`;
    } catch (error) {
      throw new Error(`Failed to export template: ${error.message}`);
    }
  }

  async generateShareLink(templateId: string, userId?: string): Promise<string> {
    try {
      await this.analyticsService.trackEvent({
        event_type: 'template_shared',
        entity_type: 'template',
        entity_id: templateId,
        user_id: userId
      });

      return `/share/template/${templateId}`;
    } catch (error) {
      throw new Error(`Failed to generate share link: ${error.message}`);
    }
  }

  // Dashboard Analytics for Creators
  async getCreatorDashboard(userId: string): Promise<any> {
    try {
      const templates = await this.db('templates')
        .where('author_id', userId)
        .select('id', 'name', 'slug', 'download_count', 'rating_average', 'rating_count', 'is_featured');

      const analytics = [];
      for (const template of templates) {
        const templateAnalytics = await this.getTemplateAnalytics(template.id);
        analytics.push({
          template,
          analytics: templateAnalytics
        });
      }

      const totalStats = analytics.reduce((acc, item) => ({
        total_views: acc.total_views + item.analytics.totals.views,
        total_downloads: acc.total_downloads + item.analytics.totals.downloads,
        total_installations: acc.total_installations + item.analytics.totals.installations,
        total_revenue: acc.total_revenue + item.analytics.totals.revenue,
        average_rating: acc.average_rating + item.template.rating_average,
        template_count: acc.template_count + 1
      }), {
        total_views: 0,
        total_downloads: 0,
        total_installations: 0,
        total_revenue: 0,
        average_rating: 0,
        template_count: 0
      });

      if (totalStats.template_count > 0) {
        totalStats.average_rating = totalStats.average_rating / totalStats.template_count;
      }

      return {
        templates: analytics,
        totalStats
      };
    } catch (error) {
      throw new Error(`Failed to get creator dashboard: ${error.message}`);
    }
  }
}