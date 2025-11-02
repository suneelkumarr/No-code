import express, { Request, Response } from 'express';
import cors from 'cors';
import compression from 'compression';
import winston from 'winston';
import crypto from 'crypto';

// Types and Interfaces
interface ServiceCategory {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

interface IntegrationService {
  id: number;
  name: string;
  category_id: number;
  display_name: string;
  description: string;
  logo_url: string;
  website_url: string;
  api_docs_url: string;
  auth_type: string;
  auth_config: any;
  base_url: string;
  rate_limit_per_hour: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

interface IntegrationTemplate {
  id: number;
  service_id: number;
  name: string;
  description: string;
  category: string;
  template_data: any;
  input_schema: any;
  output_schema: any;
  tags: string[];
  complexity_level: string;
  use_cases: string[];
  estimated_setup_time: number;
  popularity_score: number;
  is_official: boolean;
  is_featured: boolean;
  created_by: string;
  version: string;
  created_at: Date;
  updated_at: Date;
}

interface IntegrationConnection {
  id: number;
  template_id: number;
  name: string;
  description: string;
  configuration: any;
  credentials: any;
  environment: string;
  status: string;
  last_sync_at: Date;
  sync_frequency: number;
  error_count: number;
  last_error: string;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

interface TemplateParameter {
  id: number;
  template_id: number;
  name: string;
  display_name: string;
  description: string;
  type: string;
  required: boolean;
  default_value: string;
  validation_rules: any;
  options: any;
  ui_config: any;
  sort_order: number;
  created_at: Date;
}

interface IntegrationExecution {
  id: number;
  connection_id: number;
  template_id: number;
  status: string;
  trigger_type: string;
  input_data: any;
  output_data: any;
  error_message: string;
  execution_time: number;
  retry_count: number;
  started_at: Date;
  completed_at: Date;
  created_by: string;
}

// Integration Service Class
export class IntegrationService {
  private app: express.Application;
  private logger: winston.Logger;
  private db: any; // Database connection

  constructor() {
    this.app = express();
    this.logger = this.createLogger();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private createLogger(): winston.Logger {
    return winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          )
        }),
        new winston.transports.File({ 
          filename: 'logs/integration-service.log',
          maxsize: 10 * 1024 * 1024,
          maxFiles: 5
        })
      ]
    });
  }

  private setupMiddleware(): void {
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID']
    }));

    this.app.use(compression());
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Request logging middleware
    this.app.use((req, res, next) => {
      const start = Date.now();
      const requestId = req.headers['x-request-id'] || this.generateRequestId();

      res.setHeader('X-Request-ID', requestId);
      res.setHeader('X-Response-Time', `${start}ms`);

      res.on('finish', () => {
        const duration = Date.now() - start;
        this.logger.info('Integration API Request', {
          method: req.method,
          url: req.url,
          statusCode: res.statusCode,
          duration,
          requestId
        });
      });

      next();
    });
  }

  private setupRoutes(): void {
    // Service Categories
    this.app.get('/api/v1/integration/categories', this.getServiceCategories.bind(this));
    this.app.post('/api/v1/integration/categories', this.createServiceCategory.bind(this));
    this.app.put('/api/v1/integration/categories/:id', this.updateServiceCategory.bind(this));
    this.app.delete('/api/v1/integration/categories/:id', this.deleteServiceCategory.bind(this));

    // Integration Services
    this.app.get('/api/v1/integration/services', this.getIntegrationServices.bind(this));
    this.app.get('/api/v1/integration/services/:id', this.getIntegrationService.bind(this));
    this.app.post('/api/v1/integration/services', this.createIntegrationService.bind(this));
    this.app.put('/api/v1/integration/services/:id', this.updateIntegrationService.bind(this));
    this.app.delete('/api/v1/integration/services/:id', this.deleteIntegrationService.bind(this));

    // Integration Templates
    this.app.get('/api/v1/integration/templates', this.getIntegrationTemplates.bind(this));
    this.app.get('/api/v1/integration/templates/:id', this.getIntegrationTemplate.bind(this));
    this.app.post('/api/v1/integration/templates', this.createIntegrationTemplate.bind(this));
    this.app.put('/api/v1/integration/templates/:id', this.updateIntegrationTemplate.bind(this));
    this.app.delete('/api/v1/integration/templates/:id', this.deleteIntegrationTemplate.bind(this));

    // Template Parameters
    this.app.get('/api/v1/integration/templates/:templateId/parameters', this.getTemplateParameters.bind(this));
    this.app.post('/api/v1/integration/templates/:templateId/parameters', this.createTemplateParameter.bind(this));
    this.app.put('/api/v1/integration/templates/:templateId/parameters/:parameterId', this.updateTemplateParameter.bind(this));
    this.app.delete('/api/v1/integration/templates/:templateId/parameters/:parameterId', this.deleteTemplateParameter.bind(this));

    // Integration Connections
    this.app.get('/api/v1/integration/connections', this.getIntegrationConnections.bind(this));
    this.app.get('/api/v1/integration/connections/:id', this.getIntegrationConnection.bind(this));
    this.app.post('/api/v1/integration/connections', this.createIntegrationConnection.bind(this));
    this.app.put('/api/v1/integration/connections/:id', this.updateIntegrationConnection.bind(this));
    this.app.delete('/api/v1/integration/connections/:id', this.deleteIntegrationConnection.bind(this));

    // Integration Executions
    this.app.get('/api/v1/integration/executions', this.getIntegrationExecutions.bind(this));
    this.app.get('/api/v1/integration/executions/:id', this.getIntegrationExecution.bind(this));
    this.app.post('/api/v1/integration/executions/:id/execute', this.executeIntegration.bind(this));
    this.app.post('/api/v1/integration/executions/:id/retry', this.retryIntegration.bind(this));
    this.app.delete('/api/v1/integration/executions/:id', this.cancelIntegration.bind(this));

    // Custom API Templates
    this.app.get('/api/v1/integration/custom-api/:templateId', this.getCustomApiTemplate.bind(this));
    this.app.post('/api/v1/integration/custom-api', this.createCustomApiTemplate.bind(this));
    this.app.put('/api/v1/integration/custom-api/:templateId', this.updateCustomApiTemplate.bind(this));
    this.app.delete('/api/v1/integration/custom-api/:templateId', this.deleteCustomApiTemplate.bind(this));
    this.app.post('/api/v1/integration/custom-api/:templateId/test', this.testCustomApiTemplate.bind(this));

    // Webhooks
    this.app.get('/api/v1/integration/webhooks', this.getWebhooks.bind(this));
    this.app.post('/api/v1/integration/webhooks', this.createWebhook.bind(this));
    this.app.put('/api/v1/integration/webhooks/:id', this.updateWebhook.bind(this));
    this.app.delete('/api/v1/integration/webhooks/:id', this.deleteWebhook.bind(this));

    // Analytics
    this.app.get('/api/v1/integration/analytics', this.getIntegrationAnalytics.bind(this));
    this.app.get('/api/v1/integration/analytics/:serviceId', this.getServiceAnalytics.bind(this));
    this.app.get('/api/v1/integration/analytics/templates/:templateId', this.getTemplateAnalytics.bind(this));

    // Template Reviews
    this.app.get('/api/v1/integration/reviews/:templateId', this.getTemplateReviews.bind(this));
    this.app.post('/api/v1/integration/reviews', this.createTemplateReview.bind(this));
    this.app.put('/api/v1/integration/reviews/:id', this.updateTemplateReview.bind(this));
    this.app.delete('/api/v1/integration/reviews/:id', this.deleteTemplateReview.bind(this));

    // Service-specific template endpoints
    this.app.get('/api/v1/integration/salesforce/templates', this.getSalesforceTemplates.bind(this));
    this.app.get('/api/v1/integration/google/templates', this.getGoogleWorkspaceTemplates.bind(this));
    this.app.get('/api/v1/integration/slack/templates', this.getSlackTemplates.bind(this));
    this.app.get('/api/v1/integration/microsoft/templates', this.getMicrosoft365Templates.bind(this));
    this.app.get('/api/v1/integration/social/templates', this.getSocialMediaTemplates.bind(this));
    this.app.get('/api/v1/integration/ecommerce/templates', this.getEcommerceTemplates.bind(this));
    this.app.get('/api/v1/integration/marketing/templates', this.getMarketingAutomationTemplates.bind(this));
  }

  // Service Categories CRUD
  private async getServiceCategories(req: Request, res: Response): Promise<void> {
    try {
      const categories = await this.db.query('SELECT * FROM service_categories ORDER BY sort_order ASC');
      res.json({ categories });
    } catch (error) {
      this.logger.error('Failed to get service categories:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async createServiceCategory(req: Request, res: Response): Promise<void> {
    try {
      const { name, description, icon, color, sort_order } = req.body;
      const category = await this.db.query(
        'INSERT INTO service_categories (name, description, icon, color, sort_order) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [name, description, icon, color, sort_order || 0]
      );
      res.status(201).json({ category: category.rows[0] });
    } catch (error) {
      this.logger.error('Failed to create service category:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async updateServiceCategory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, description, icon, color, sort_order } = req.body;
      const category = await this.db.query(
        'UPDATE service_categories SET name = $1, description = $2, icon = $3, color = $4, sort_order = $5 WHERE id = $6 RETURNING *',
        [name, description, icon, color, sort_order, id]
      );
      res.json({ category: category.rows[0] });
    } catch (error) {
      this.logger.error('Failed to update service category:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async deleteServiceCategory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.db.query('DELETE FROM service_categories WHERE id = $1', [id]);
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to delete service category:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Integration Services CRUD
  private async getIntegrationServices(req: Request, res: Response): Promise<void> {
    try {
      const { category_id, is_active } = req.query;
      let query = 'SELECT s.*, c.name as category_name FROM integration_services s LEFT JOIN service_categories c ON s.category_id = c.id';
      const conditions = [];
      const params = [];

      if (category_id) {
        conditions.push('s.category_id = $' + (params.length + 1));
        params.push(category_id);
      }

      if (is_active !== undefined) {
        conditions.push('s.is_active = $' + (params.length + 1));
        params.push(is_active === 'true');
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY s.name ASC';

      const services = await this.db.query(query, params);
      res.json({ services: services.rows });
    } catch (error) {
      this.logger.error('Failed to get integration services:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getIntegrationService(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const service = await this.db.query(
        'SELECT s.*, c.name as category_name FROM integration_services s LEFT JOIN service_categories c ON s.category_id = c.id WHERE s.id = $1',
        [id]
      );
      
      if (service.rows.length === 0) {
        res.status(404).json({ error: 'Integration service not found' });
        return;
      }

      res.json({ service: service.rows[0] });
    } catch (error) {
      this.logger.error('Failed to get integration service:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async createIntegrationService(req: Request, res: Response): Promise<void> {
    try {
      const serviceData = req.body;
      const service = await this.db.query(
        `INSERT INTO integration_services (
          name, category_id, display_name, description, logo_url, website_url, 
          api_docs_url, auth_type, auth_config, base_url, rate_limit_per_hour, is_active
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
        [
          serviceData.name, serviceData.category_id, serviceData.display_name,
          serviceData.description, serviceData.logo_url, serviceData.website_url,
          serviceData.api_docs_url, serviceData.auth_type, serviceData.auth_config,
          serviceData.base_url, serviceData.rate_limit_per_hour, serviceData.is_active
        ]
      );
      res.status(201).json({ service: service.rows[0] });
    } catch (error) {
      this.logger.error('Failed to create integration service:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async updateIntegrationService(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const serviceData = req.body;
      const service = await this.db.query(
        `UPDATE integration_services SET 
          name = $1, category_id = $2, display_name = $3, description = $4, 
          logo_url = $5, website_url = $6, api_docs_url = $7, auth_type = $8,
          auth_config = $9, base_url = $10, rate_limit_per_hour = $11, is_active = $12
        WHERE id = $13 RETURNING *`,
        [
          serviceData.name, serviceData.category_id, serviceData.display_name,
          serviceData.description, serviceData.logo_url, serviceData.website_url,
          serviceData.api_docs_url, serviceData.auth_type, serviceData.auth_config,
          serviceData.base_url, serviceData.rate_limit_per_hour, serviceData.is_active, id
        ]
      );
      res.json({ service: service.rows[0] });
    } catch (error) {
      this.logger.error('Failed to update integration service:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async deleteIntegrationService(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.db.query('DELETE FROM integration_services WHERE id = $1', [id]);
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to delete integration service:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Integration Templates CRUD
  private async getIntegrationTemplates(req: Request, res: Response): Promise<void> {
    try {
      const { service_id, category, complexity_level, is_featured, search } = req.query;
      let query = `
        SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
        FROM integration_templates t 
        LEFT JOIN integration_services s ON t.service_id = s.id
      `;
      const conditions = [];
      const params = [];

      if (service_id) {
        conditions.push('t.service_id = $' + (params.length + 1));
        params.push(service_id);
      }

      if (category) {
        conditions.push('t.category = $' + (params.length + 1));
        params.push(category);
      }

      if (complexity_level) {
        conditions.push('t.complexity_level = $' + (params.length + 1));
        params.push(complexity_level);
      }

      if (is_featured !== undefined) {
        conditions.push('t.is_featured = $' + (params.length + 1));
        params.push(is_featured === 'true');
      }

      if (search) {
        conditions.push(`(t.name ILIKE $${params.length + 1} OR t.description ILIKE $${params.length + 1})`);
        params.push(`%${search}%`);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY t.popularity_score DESC, t.created_at DESC';

      const templates = await this.db.query(query, params);
      res.json({ templates: templates.rows });
    } catch (error) {
      this.logger.error('Failed to get integration templates:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getIntegrationTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const template = await this.db.query(
        `SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
         FROM integration_templates t 
         LEFT JOIN integration_services s ON t.service_id = s.id 
         WHERE t.id = $1`,
        [id]
      );
      
      if (template.rows.length === 0) {
        res.status(404).json({ error: 'Integration template not found' });
        return;
      }

      // Get template parameters
      const parameters = await this.db.query(
        'SELECT * FROM template_parameters WHERE template_id = $1 ORDER BY sort_order ASC',
        [id]
      );

      const templateData = template.rows[0];
      templateData.parameters = parameters.rows;

      res.json({ template: templateData });
    } catch (error) {
      this.logger.error('Failed to get integration template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async createIntegrationTemplate(req: Request, res: Response): Promise<void> {
    try {
      const templateData = req.body;
      const template = await this.db.query(
        `INSERT INTO integration_templates (
          service_id, name, description, category, template_data, input_schema, 
          output_schema, tags, complexity_level, use_cases, estimated_setup_time,
          popularity_score, is_official, is_featured, created_by, version
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *`,
        [
          templateData.service_id, templateData.name, templateData.description,
          templateData.category, templateData.template_data, templateData.input_schema,
          templateData.output_schema, templateData.tags, templateData.complexity_level,
          templateData.use_cases, templateData.estimated_setup_time, templateData.popularity_score,
          templateData.is_official, templateData.is_featured, templateData.created_by, templateData.version
        ]
      );
      res.status(201).json({ template: template.rows[0] });
    } catch (error) {
      this.logger.error('Failed to create integration template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async updateIntegrationTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const templateData = req.body;
      const template = await this.db.query(
        `UPDATE integration_templates SET 
          service_id = $1, name = $2, description = $3, category = $4,
          template_data = $5, input_schema = $6, output_schema = $7,
          tags = $8, complexity_level = $9, use_cases = $10, estimated_setup_time = $11,
          popularity_score = $12, is_official = $13, is_featured = $14, version = $15
        WHERE id = $16 RETURNING *`,
        [
          templateData.service_id, templateData.name, templateData.description,
          templateData.category, templateData.template_data, templateData.input_schema,
          templateData.output_schema, templateData.tags, templateData.complexity_level,
          templateData.use_cases, templateData.estimated_setup_time, templateData.popularity_score,
          templateData.is_official, templateData.is_featured, templateData.version, id
        ]
      );
      res.json({ template: template.rows[0] });
    } catch (error) {
      this.logger.error('Failed to update integration template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async deleteIntegrationTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.db.query('DELETE FROM integration_templates WHERE id = $1', [id]);
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to delete integration template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Template Parameters CRUD
  private async getTemplateParameters(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      const parameters = await this.db.query(
        'SELECT * FROM template_parameters WHERE template_id = $1 ORDER BY sort_order ASC',
        [templateId]
      );
      res.json({ parameters: parameters.rows });
    } catch (error) {
      this.logger.error('Failed to get template parameters:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async createTemplateParameter(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      const paramData = req.body;
      const parameter = await this.db.query(
        `INSERT INTO template_parameters (
          template_id, name, display_name, description, type, required,
          default_value, validation_rules, options, ui_config, sort_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
        [
          templateId, paramData.name, paramData.display_name, paramData.description,
          paramData.type, paramData.required, paramData.default_value,
          paramData.validation_rules, paramData.options, paramData.ui_config, paramData.sort_order
        ]
      );
      res.status(201).json({ parameter: parameter.rows[0] });
    } catch (error) {
      this.logger.error('Failed to create template parameter:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async updateTemplateParameter(req: Request, res: Response): Promise<void> {
    try {
      const { templateId, parameterId } = req.params;
      const paramData = req.body;
      const parameter = await this.db.query(
        `UPDATE template_parameters SET 
          name = $1, display_name = $2, description = $3, type = $4,
          required = $5, default_value = $6, validation_rules = $7,
          options = $8, ui_config = $9, sort_order = $10
        WHERE id = $11 AND template_id = $12 RETURNING *`,
        [
          paramData.name, paramData.display_name, paramData.description,
          paramData.type, paramData.required, paramData.default_value,
          paramData.validation_rules, paramData.options, paramData.ui_config, 
          paramData.sort_order, parameterId, templateId
        ]
      );
      res.json({ parameter: parameter.rows[0] });
    } catch (error) {
      this.logger.error('Failed to update template parameter:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async deleteTemplateParameter(req: Request, res: Response): Promise<void> {
    try {
      const { parameterId } = req.params;
      await this.db.query('DELETE FROM template_parameters WHERE id = $1', [parameterId]);
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to delete template parameter:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Integration Connections CRUD
  private async getIntegrationConnections(req: Request, res: Response): Promise<void> {
    try {
      const { template_id, status, environment } = req.query;
      let query = `
        SELECT c.*, t.name as template_name, t.category as template_category
        FROM integration_connections c
        LEFT JOIN integration_templates t ON c.template_id = t.id
      `;
      const conditions = [];
      const params = [];

      if (template_id) {
        conditions.push('c.template_id = $' + (params.length + 1));
        params.push(template_id);
      }

      if (status) {
        conditions.push('c.status = $' + (params.length + 1));
        params.push(status);
      }

      if (environment) {
        conditions.push('c.environment = $' + (params.length + 1));
        params.push(environment);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY c.created_at DESC';

      const connections = await this.db.query(query, params);
      res.json({ connections: connections.rows });
    } catch (error) {
      this.logger.error('Failed to get integration connections:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getIntegrationConnection(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const connection = await this.db.query(
        `SELECT c.*, t.name as template_name, t.category as template_category
         FROM integration_connections c
         LEFT JOIN integration_templates t ON c.template_id = t.id
         WHERE c.id = $1`,
        [id]
      );
      
      if (connection.rows.length === 0) {
        res.status(404).json({ error: 'Integration connection not found' });
        return;
      }

      res.json({ connection: connection.rows[0] });
    } catch (error) {
      this.logger.error('Failed to get integration connection:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async createIntegrationConnection(req: Request, res: Response): Promise<void> {
    try {
      const connectionData = req.body;
      const connection = await this.db.query(
        `INSERT INTO integration_connections (
          template_id, name, description, configuration, credentials,
          environment, status, sync_frequency, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [
          connectionData.template_id, connectionData.name, connectionData.description,
          connectionData.configuration, this.encryptCredentials(connectionData.credentials),
          connectionData.environment, connectionData.status || 'inactive',
          connectionData.sync_frequency, connectionData.created_by
        ]
      );
      res.status(201).json({ connection: connection.rows[0] });
    } catch (error) {
      this.logger.error('Failed to create integration connection:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async updateIntegrationConnection(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const connectionData = req.body;
      const connection = await this.db.query(
        `UPDATE integration_connections SET 
          name = $1, description = $2, configuration = $3, credentials = $4,
          environment = $5, status = $6, sync_frequency = $7
        WHERE id = $8 RETURNING *`,
        [
          connectionData.name, connectionData.description, connectionData.configuration,
          connectionData.credentials ? this.encryptCredentials(connectionData.credentials) : undefined,
          connectionData.environment, connectionData.status, connectionData.sync_frequency, id
        ]
      );
      res.json({ connection: connection.rows[0] });
    } catch (error) {
      this.logger.error('Failed to update integration connection:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async deleteIntegrationConnection(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.db.query('DELETE FROM integration_connections WHERE id = $1', [id]);
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to delete integration connection:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Integration Executions
  private async getIntegrationExecutions(req: Request, res: Response): Promise<void> {
    try {
      const { connection_id, status, limit = 50 } = req.query;
      let query = `
        SELECT e.*, c.name as connection_name, t.name as template_name
        FROM integration_executions e
        LEFT JOIN integration_connections c ON e.connection_id = c.id
        LEFT JOIN integration_templates t ON e.template_id = t.id
      `;
      const conditions = [];
      const params = [];

      if (connection_id) {
        conditions.push('e.connection_id = $' + (params.length + 1));
        params.push(connection_id);
      }

      if (status) {
        conditions.push('e.status = $' + (params.length + 1));
        params.push(status);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY e.started_at DESC LIMIT $' + (params.length + 1);
      params.push(limit);

      const executions = await this.db.query(query, params);
      res.json({ executions: executions.rows });
    } catch (error) {
      this.logger.error('Failed to get integration executions:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getIntegrationExecution(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const execution = await this.db.query(
        `SELECT e.*, c.name as connection_name, t.name as template_name
         FROM integration_executions e
         LEFT JOIN integration_connections c ON e.connection_id = c.id
         LEFT JOIN integration_templates t ON e.template_id = t.id
         WHERE e.id = $1`,
        [id]
      );
      
      if (execution.rows.length === 0) {
        res.status(404).json({ error: 'Integration execution not found' });
        return;
      }

      res.json({ execution: execution.rows[0] });
    } catch (error) {
      this.logger.error('Failed to get integration execution:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async executeIntegration(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const executionId = await this.executeIntegrationAsync(id, req.body);
      res.json({ execution_id: executionId, status: 'started' });
    } catch (error) {
      this.logger.error('Failed to execute integration:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async retryIntegration(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const execution = await this.db.query('SELECT * FROM integration_executions WHERE id = $1', [id]);
      
      if (execution.rows.length === 0) {
        res.status(404).json({ error: 'Integration execution not found' });
        return;
      }

      const executionData = execution.rows[0];
      if (executionData.retry_count >= 3) {
        res.status(400).json({ error: 'Maximum retry limit exceeded' });
        return;
      }

      const newExecutionId = await this.executeIntegrationAsync(
        executionData.connection_id,
        executionData.input_data,
        executionData.template_id,
        'retry'
      );

      res.json({ execution_id: newExecutionId, status: 'started' });
    } catch (error) {
      this.logger.error('Failed to retry integration:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async cancelIntegration(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.db.query(
        'UPDATE integration_executions SET status = \'cancelled\' WHERE id = $1 AND status = \'pending\'',
        [id]
      );
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to cancel integration:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Custom API Templates
  private async getCustomApiTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      const template = await this.db.query(
        `SELECT c.*, t.name, t.description
         FROM custom_api_templates c
         LEFT JOIN integration_templates t ON c.template_id = t.id
         WHERE c.template_id = $1`,
        [templateId]
      );
      
      if (template.rows.length === 0) {
        res.status(404).json({ error: 'Custom API template not found' });
        return;
      }

      res.json({ template: template.rows[0] });
    } catch (error) {
      this.logger.error('Failed to get custom API template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async createCustomApiTemplate(req: Request, res: Response): Promise<void> {
    try {
      const templateData = req.body;
      const template = await this.db.query(
        `INSERT INTO custom_api_templates (
          template_id, base_url, http_methods, request_schema, response_schema,
          authentication_config, rate_limit_config, retry_config, timeout_config,
          headers, query_parameters, path_parameters
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
        [
          templateData.template_id, templateData.base_url, templateData.http_methods,
          templateData.request_schema, templateData.response_schema,
          templateData.authentication_config, templateData.rate_limit_config,
          templateData.retry_config, templateData.timeout_config,
          templateData.headers, templateData.query_parameters, templateData.path_parameters
        ]
      );
      res.status(201).json({ template: template.rows[0] });
    } catch (error) {
      this.logger.error('Failed to create custom API template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async updateCustomApiTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      const templateData = req.body;
      const template = await this.db.query(
        `UPDATE custom_api_templates SET 
          base_url = $1, http_methods = $2, request_schema = $3, response_schema = $4,
          authentication_config = $5, rate_limit_config = $6, retry_config = $7,
          timeout_config = $8, headers = $9, query_parameters = $10, path_parameters = $11
        WHERE template_id = $12 RETURNING *`,
        [
          templateData.base_url, templateData.http_methods, templateData.request_schema,
          templateData.response_schema, templateData.authentication_config,
          templateData.rate_limit_config, templateData.retry_config, templateData.timeout_config,
          templateData.headers, templateData.query_parameters, templateData.path_parameters, templateId
        ]
      );
      res.json({ template: template.rows[0] });
    } catch (error) {
      this.logger.error('Failed to update custom API template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async deleteCustomApiTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      await this.db.query('DELETE FROM custom_api_templates WHERE template_id = $1', [templateId]);
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to delete custom API template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async testCustomApiTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      const { method, url, headers, body } = req.body;
      
      // Implementation would depend on the specific custom API testing logic
      const testResult = await this.performApiTest(templateId, method, url, headers, body);
      
      res.json({ result: testResult });
    } catch (error) {
      this.logger.error('Failed to test custom API template:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Service-specific template endpoints
  private async getSalesforceTemplates(req: Request, res: Response): Promise<void> {
    try {
      const templates = await this.db.query(
        `SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
         FROM integration_templates t 
         LEFT JOIN integration_services s ON t.service_id = s.id
         WHERE s.name = 'salesforce'
         ORDER BY t.popularity_score DESC`
      );
      res.json({ templates: templates.rows });
    } catch (error) {
      this.logger.error('Failed to get Salesforce templates:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getGoogleWorkspaceTemplates(req: Request, res: Response): Promise<void> {
    try {
      const templates = await this.db.query(
        `SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
         FROM integration_templates t 
         LEFT JOIN integration_services s ON t.service_id = s.id
         WHERE s.name IN ('google_sheets', 'google_drive', 'gmail', 'google_calendar')
         ORDER BY t.popularity_score DESC`
      );
      res.json({ templates: templates.rows });
    } catch (error) {
      this.logger.error('Failed to get Google Workspace templates:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getSlackTemplates(req: Request, res: Response): Promise<void> {
    try {
      const templates = await this.db.query(
        `SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
         FROM integration_templates t 
         LEFT JOIN integration_services s ON t.service_id = s.id
         WHERE s.name = 'slack'
         ORDER BY t.popularity_score DESC`
      );
      res.json({ templates: templates.rows });
    } catch (error) {
      this.logger.error('Failed to get Slack templates:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getMicrosoft365Templates(req: Request, res: Response): Promise<void> {
    try {
      const templates = await this.db.query(
        `SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
         FROM integration_templates t 
         LEFT JOIN integration_services s ON t.service_id = s.id
         WHERE s.name IN ('microsoft_excel', 'microsoft_onedrive', 'microsoft_outlook', 'microsoft_teams')
         ORDER BY t.popularity_score DESC`
      );
      res.json({ templates: templates.rows });
    } catch (error) {
      this.logger.error('Failed to get Microsoft 365 templates:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getSocialMediaTemplates(req: Request, res: Response): Promise<void> {
    try {
      const templates = await this.db.query(
        `SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
         FROM integration_templates t 
         LEFT JOIN integration_services s ON t.service_id = s.id
         WHERE s.name IN ('twitter', 'linkedin', 'facebook')
         ORDER BY t.popularity_score DESC`
      );
      res.json({ templates: templates.rows });
    } catch (error) {
      this.logger.error('Failed to get social media templates:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getEcommerceTemplates(req: Request, res: Response): Promise<void> {
    try {
      const templates = await this.db.query(
        `SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
         FROM integration_templates t 
         LEFT JOIN integration_services s ON t.service_id = s.id
         WHERE s.name IN ('shopify', 'woocommerce', 'stripe')
         ORDER BY t.popularity_score DESC`
      );
      res.json({ templates: templates.rows });
    } catch (error) {
      this.logger.error('Failed to get e-commerce templates:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getMarketingAutomationTemplates(req: Request, res: Response): Promise<void> {
    try {
      const templates = await this.db.query(
        `SELECT t.*, s.display_name as service_name, s.logo_url as service_logo
         FROM integration_templates t 
         LEFT JOIN integration_services s ON t.service_id = s.id
         WHERE s.name IN ('mailchimp', 'hubspot', 'sendgrid')
         ORDER BY t.popularity_score DESC`
      );
      res.json({ templates: templates.rows });
    } catch (error) {
      this.logger.error('Failed to get marketing automation templates:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Analytics endpoints
  private async getIntegrationAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { start_date, end_date } = req.query;
      let query = `
        SELECT 
          date,
          service_id,
          template_id,
          SUM(executions_count) as total_executions,
          SUM(success_count) as successful_executions,
          SUM(failure_count) as failed_executions,
          AVG(avg_execution_time) as avg_execution_time,
          SUM(total_data_processed) as total_data_processed
        FROM integration_analytics
      `;
      const conditions = [];
      const params = [];

      if (start_date) {
        conditions.push('date >= $' + (params.length + 1));
        params.push(start_date);
      }

      if (end_date) {
        conditions.push('date <= $' + (params.length + 1));
        params.push(end_date);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' GROUP BY date, service_id, template_id ORDER BY date DESC';

      const analytics = await this.db.query(query, params);
      res.json({ analytics: analytics.rows });
    } catch (error) {
      this.logger.error('Failed to get integration analytics:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getServiceAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { serviceId } = req.params;
      const analytics = await this.db.query(
        'SELECT * FROM integration_analytics WHERE service_id = $1 ORDER BY date DESC LIMIT 30',
        [serviceId]
      );
      res.json({ analytics: analytics.rows });
    } catch (error) {
      this.logger.error('Failed to get service analytics:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async getTemplateAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      const analytics = await this.db.query(
        'SELECT * FROM integration_analytics WHERE template_id = $1 ORDER BY date DESC LIMIT 30',
        [templateId]
      );
      res.json({ analytics: analytics.rows });
    } catch (error) {
      this.logger.error('Failed to get template analytics:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Template Reviews
  private async getTemplateReviews(req: Request, res: Response): Promise<void> {
    try {
      const { templateId } = req.params;
      const reviews = await this.db.query(
        `SELECT r.*, u.name as user_name
         FROM template_reviews r
         LEFT JOIN users u ON r.user_id = u.id
         WHERE r.template_id = $1
         ORDER BY r.created_at DESC`,
        [templateId]
      );
      res.json({ reviews: reviews.rows });
    } catch (error) {
      this.logger.error('Failed to get template reviews:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async createTemplateReview(req: Request, res: Response): Promise<void> {
    try {
      const reviewData = req.body;
      const review = await this.db.query(
        'INSERT INTO template_reviews (template_id, user_id, rating, review_text, use_case) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [reviewData.template_id, reviewData.user_id, reviewData.rating, reviewData.review_text, reviewData.use_case]
      );
      res.status(201).json({ review: review.rows[0] });
    } catch (error) {
      this.logger.error('Failed to create template review:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async updateTemplateReview(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const reviewData = req.body;
      const review = await this.db.query(
        'UPDATE template_reviews SET rating = $1, review_text = $2, use_case = $3 WHERE id = $4 RETURNING *',
        [reviewData.rating, reviewData.review_text, reviewData.use_case, id]
      );
      res.json({ review: review.rows[0] });
    } catch (error) {
      this.logger.error('Failed to update template review:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async deleteTemplateReview(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.db.query('DELETE FROM template_reviews WHERE id = $1', [id]);
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to delete template review:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Webhooks
  private async getWebhooks(req: Request, res: Response): Promise<void> {
    try {
      const { connection_id } = req.query;
      let query = `
        SELECT w.*, c.name as connection_name
        FROM integration_webhooks w
        LEFT JOIN integration_connections c ON w.connection_id = c.id
      `;
      const params = [];

      if (connection_id) {
        query += ' WHERE w.connection_id = $1';
        params.push(connection_id);
      }

      query += ' ORDER BY w.created_at DESC';

      const webhooks = await this.db.query(query, params);
      res.json({ webhooks: webhooks.rows });
    } catch (error) {
      this.logger.error('Failed to get webhooks:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async createWebhook(req: Request, res: Response): Promise<void> {
    try {
      const webhookData = req.body;
      const webhook = await this.db.query(
        'INSERT INTO integration_webhooks (connection_id, name, url, secret, events, is_active, headers, retry_policy) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
        [
          webhookData.connection_id, webhookData.name, webhookData.url,
          webhookData.secret, webhookData.events, webhookData.is_active,
          webhookData.headers, webhookData.retry_policy
        ]
      );
      res.status(201).json({ webhook: webhook.rows[0] });
    } catch (error) {
      this.logger.error('Failed to create webhook:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async updateWebhook(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const webhookData = req.body;
      const webhook = await this.db.query(
        'UPDATE integration_webhooks SET name = $1, url = $2, secret = $3, events = $4, is_active = $5, headers = $6, retry_policy = $7 WHERE id = $8 RETURNING *',
        [
          webhookData.name, webhookData.url, webhookData.secret, webhookData.events,
          webhookData.is_active, webhookData.headers, webhookData.retry_policy, id
        ]
      );
      res.json({ webhook: webhook.rows[0] });
    } catch (error) {
      this.logger.error('Failed to update webhook:', error);
      res.status(500).json({ error: error.message });
    }
  }

  private async deleteWebhook(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.db.query('DELETE FROM integration_webhooks WHERE id = $1', [id]);
      res.json({ success: true });
    } catch (error) {
      this.logger.error('Failed to delete webhook:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // Helper methods
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private encryptCredentials(credentials: any): string {
    if (!credentials) return '';
    const algorithm = 'aes-256-gcm';
    const key = crypto.scryptSync(process.env.ENCRYPTION_KEY || 'default_key', 'salt', 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(algorithm, key);
    cipher.setAAD(Buffer.from('integration_credentials'));
    
    let encrypted = cipher.update(JSON.stringify(credentials), 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
  }

  private decryptCredentials(encryptedCredentials: string): any {
    if (!encryptedCredentials) return {};
    
    const [ivHex, authTagHex, encrypted] = encryptedCredentials.split(':');
    const algorithm = 'aes-256-gcm';
    const key = crypto.scryptSync(process.env.ENCRYPTION_KEY || 'default_key', 'salt', 32);
    
    const decipher = crypto.createDecipher(algorithm, key);
    decipher.setAAD(Buffer.from('integration_credentials'));
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return JSON.parse(decrypted);
  }

  private async executeIntegrationAsync(connectionId: number, inputData?: any, templateId?: number, triggerType: string = 'manual'): Promise<number> {
    // Create execution record
    const execution = await this.db.query(
      'INSERT INTO integration_executions (connection_id, template_id, trigger_type, input_data) VALUES ($1, $2, $3, $4) RETURNING id',
      [connectionId, templateId, triggerType, inputData]
    );

    const executionId = execution.rows[0].id;

    // Execute in background (in a real implementation, this would use a job queue)
    this.processIntegrationExecution(executionId).catch(error => {
      this.logger.error('Background integration execution failed:', error);
    });

    return executionId;
  }

  private async processIntegrationExecution(executionId: number): Promise<void> {
    try {
      // Update status to running
      await this.db.query('UPDATE integration_executions SET status = \'running\' WHERE id = $1', [executionId]);

      // Get execution details
      const execution = await this.db.query(
        'SELECT * FROM integration_executions WHERE id = $1',
        [executionId]
      );
      const execData = execution.rows[0];

      // Get connection and template details
      const connection = await this.db.query(
        'SELECT * FROM integration_connections WHERE id = $1',
        [execData.connection_id]
      );
      const connData = connection.rows[0];

      const template = await this.db.query(
        'SELECT * FROM integration_templates WHERE id = $1',
        [execData.template_id]
      );
      const templateData = template.rows[0];

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update completion status
      await this.db.query(
        'UPDATE integration_executions SET status = \'completed\', completed_at = CURRENT_TIMESTAMP WHERE id = $1',
        [executionId]
      );

      // Update connection last sync time
      await this.db.query(
        'UPDATE integration_connections SET last_sync_at = CURRENT_TIMESTAMP WHERE id = $1',
        [execData.connection_id]
      );

    } catch (error) {
      this.logger.error('Integration execution failed:', error);
      await this.db.query(
        'UPDATE integration_executions SET status = \'failed\', error_message = $1, completed_at = CURRENT_TIMESTAMP WHERE id = $2',
        [error.message, executionId]
      );
    }
  }

  private async performApiTest(templateId: number, method: string, url: string, headers: any, body: any): Promise<any> {
    // Implementation would depend on specific API testing logic
    return {
      status: 'success',
      responseTime: 150,
      statusCode: 200,
      responseSize: 1024,
      success: true
    };
  }

  public getApp(): express.Application {
    return this.app;
  }
}

export default IntegrationService;