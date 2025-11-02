/**
 * Notification Service for Developer Communications
 * Handles email, in-app, and push notifications
 */

export interface NotificationPreferences {
  email: boolean;
  in_app: boolean;
  push: boolean;
  webhook: boolean;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: 'email' | 'in_app' | 'push' | 'webhook';
  subject?: string;
  content: string;
  variables: string[];
}

export class NotificationService {
  private templates: Map<string, NotificationTemplate> = new Map();
  private preferences: Map<string, NotificationPreferences> = new Map();

  constructor() {
    this.initializeDefaultTemplates();
  }

  /**
   * Initialize default notification templates
   */
  private initializeDefaultTemplates(): void {
    const templates: NotificationTemplate[] = [
      {
        id: 'api_key_created',
        name: 'API Key Created',
        type: 'email',
        subject: 'Your new API key has been created',
        content: 'A new API key "{{key_name}}" has been created for your developer account.',
        variables: ['key_name', 'developer_name']
      },
      {
        id: 'api_key_revoked',
        name: 'API Key Revoked',
        type: 'email',
        subject: 'API key revoked',
        content: 'Your API key "{{key_name}}" has been revoked and is no longer active.',
        variables: ['key_name']
      },
      {
        id: 'rate_limit_exceeded',
        name: 'Rate Limit Exceeded',
        type: 'email',
        subject: 'API rate limit exceeded',
        content: 'You have exceeded your hourly API rate limit of {{limit}} requests.',
        variables: ['limit']
      },
      {
        id: 'webhook_failed',
        name: 'Webhook Delivery Failed',
        type: 'email',
        subject: 'Webhook delivery failed',
        content: 'Webhook delivery to {{webhook_url}} has failed after multiple attempts.',
        variables: ['webhook_url']
      },
      {
        id: 'account_approved',
        name: 'Developer Account Approved',
        type: 'email',
        subject: 'Your developer account has been approved',
        content: 'Congratulations! Your developer account has been approved and you can now access all features.',
        variables: ['developer_name']
      }
    ];

    for (const template of templates) {
      this.templates.set(template.id, template);
    }
  }

  /**
   * Send notification
   */
  async sendNotification(
    userId: string,
    templateId: string,
    variables: Record<string, string>,
    preferences?: NotificationPreferences
  ): Promise<void> {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    // Check user preferences
    const userPrefs = preferences || this.preferences.get(userId);
    if (!userPrefs || !userPrefs[template.type]) {
      return; // User has disabled this notification type
    }

    // Render template with variables
    const content = this.renderTemplate(template.content, variables);
    const subject = template.subject ? this.renderTemplate(template.subject, variables) : undefined;

    // Send based on type
    switch (template.type) {
      case 'email':
        await this.sendEmail(userId, subject, content);
        break;
      case 'in_app':
        await this.sendInAppNotification(userId, content, variables);
        break;
      case 'push':
        await this.sendPushNotification(userId, subject, content);
        break;
      case 'webhook':
        await this.sendWebhookNotification(userId, templateId, variables);
        break;
    }
  }

  /**
   * Send email notification
   */
  private async sendEmail(userId: string, subject: string | undefined, content: string): Promise<void> {
    // In a real implementation, this would integrate with an email service
    console.log(`Email to ${userId}: ${subject}\n${content}`);
    
    // Log notification
    await this.logNotification('email', userId, { subject, content });
  }

  /**
   * Send in-app notification
   */
  private async sendInAppNotification(userId: string, content: string, variables: Record<string, string>): Promise<void> {
    // In a real implementation, this would store notification in database for UI display
    console.log(`In-app notification to ${userId}: ${content}`);
    
    await this.logNotification('in_app', userId, { content, variables });
  }

  /**
   * Send push notification
   */
  private async sendPushNotification(userId: string, subject: string | undefined, content: string): Promise<void> {
    // In a real implementation, this would integrate with a push notification service
    console.log(`Push notification to ${userId}: ${subject} - ${content}`);
    
    await this.logNotification('push', userId, { subject, content });
  }

  /**
   * Send webhook notification
   */
  private async sendWebhookNotification(userId: string, templateId: string, variables: Record<string, string>): Promise<void> {
    // This would trigger a webhook to user's configured endpoint
    console.log(`Webhook notification to ${userId}: ${templateId}`, variables);
    
    await this.logNotification('webhook', userId, { templateId, variables });
  }

  /**
   * Render template with variables
   */
  private renderTemplate(template: string, variables: Record<string, string>): string {
    let rendered = template;
    
    for (const [key, value] of Object.entries(variables)) {
      const placeholder = `{{${key}}}`;
      rendered = rendered.replace(new RegExp(placeholder, 'g'), value);
    }
    
    return rendered;
  }

  /**
   * Log notification
   */
  private async logNotification(type: string, userId: string, data: any): Promise<void> {
    // This would log to database in a real implementation
    console.log(`Notification logged:`, { type, userId, data });
  }

  /**
   * Update user notification preferences
   */
  updateNotificationPreferences(userId: string, preferences: NotificationPreferences): void {
    this.preferences.set(userId, preferences);
  }

  /**
   * Get user notification preferences
   */
  getNotificationPreferences(userId: string): NotificationPreferences | undefined {
    return this.preferences.get(userId);
  }

  /**
   * Create custom notification template
   */
  createTemplate(template: NotificationTemplate): void {
    this.templates.set(template.id, template);
  }

  /**
   * Get all templates
   */
  getAllTemplates(): NotificationTemplate[] {
    return Array.from(this.templates.values());
  }

  /**
   * Send bulk notifications
   */
  async sendBulkNotification(
    userIds: string[],
    templateId: string,
    variables: Record<string, string>
  ): Promise<void> {
    const promises = userIds.map(userId => 
      this.sendNotification(userId, templateId, variables)
    );
    
    await Promise.all(promises);
  }
}

export default NotificationService;
