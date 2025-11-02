/**
 * Webhook Service for Real-time Notifications
 * Handles webhook delivery, retry logic, and event management
 */

import crypto from 'crypto';
import fetch from 'node-fetch';

export interface WebhookEvent {
  id: string;
  type: string;
  data: any;
  timestamp: Date;
  delivery_attempts: number;
  next_delivery_at?: Date;
}

export class WebhookService {
  private webhookQueue: Map<string, WebhookEvent[]> = new Map();
  private retryDelays = [1000, 5000, 15000, 30000, 60000]; // 1s, 5s, 15s, 30s, 1min

  /**
   * Trigger webhook event
   */
  async trigger(developerAccountId: string, eventType: string, data: any): Promise<void> {
    // Get active webhooks for the developer account
    const webhooks = await this.getActiveWebhooks(developerAccountId);
    
    // Filter webhooks that should receive this event
    const matchingWebhooks = webhooks.filter(webhook => 
      webhook.events.includes(eventType)
    );

    // Queue webhook deliveries
    for (const webhook of matchingWebhooks) {
      await this.queueWebhookDelivery(webhook.id, {
        id: crypto.randomUUID(),
        type: eventType,
        data,
        timestamp: new Date(),
        delivery_attempts: 0
      });
    }
  }

  /**
   * Queue webhook delivery
   */
  private async queueWebhookDelivery(webhookId: string, event: WebhookEvent): Promise<void> {
    const queue = this.webhookQueue.get(webhookId) || [];
    queue.push(event);
    this.webhookQueue.set(webhookId, queue);

    // Start processing queue
    this.processWebhookQueue(webhookId);
  }

  /**
   * Process webhook delivery queue
   */
  private async processWebhookQueue(webhookId: string): Promise<void> {
    const queue = this.webhookQueue.get(webhookId);
    if (!queue || queue.length === 0) return;

    const event = queue.shift();
    if (!event) return;

    try {
      await this.deliverWebhook(webhookId, event);
      
      // Update delivery status in database
      await this.updateDeliveryStatus(webhookId, event.id, 'delivered', Date.now());
    } catch (error) {
      console.error(`Webhook delivery failed for ${webhookId}:`, error);
      
      // Retry logic
      if (event.delivery_attempts < this.retryDelays.length) {
        event.delivery_attempts++;
        event.next_delivery_at = new Date(Date.now() + this.retryDelays[event.delivery_attempts - 1]);
        
        // Re-queue with delay
        setTimeout(() => {
          this.processWebhookQueue(webhookId);
        }, this.retryDelays[event.delivery_attempts - 1]);
      } else {
        // Max retries exceeded
        await this.updateDeliveryStatus(webhookId, event.id, 'failed', Date.now(), error.message);
      }
    }

    // Continue processing queue
    if (queue.length > 0) {
      setTimeout(() => this.processWebhookQueue(webhookId), 100);
    }
  }

  /**
   * Deliver webhook payload
   */
  private async deliverWebhook(webhookId: string, event: WebhookEvent): Promise<void> {
    // Get webhook configuration
    const webhook = await this.getWebhookConfiguration(webhookId);
    if (!webhook || webhook.status !== 'active') {
      throw new Error('Webhook is not active');
    }

    // Prepare payload
    const payload = {
      id: event.id,
      type: event.type,
      data: event.data,
      timestamp: event.timestamp.toISOString(),
      created_at: new Date().toISOString()
    };

    // Create signature
    const signature = this.createSignature(payload, webhook.secret_hash);

    // Deliver webhook
    const response = await fetch(webhook.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Marketplace-Webhook/1.0',
        'X-Marketplace-Event': event.type,
        'X-Marketplace-Signature': signature,
        'X-Marketplace-Delivery': event.id
      },
      body: JSON.stringify(payload),
      timeout: 10000
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const responseBody = await response.text();
    
    // Log delivery attempt
    await this.logDeliveryAttempt(webhookId, event.id, {
      status_code: response.status,
      response_body: responseBody,
      successful: response.status >= 200 && response.status < 300
    });
  }

  /**
   * Create webhook signature
   */
  private createSignature(payload: any, secretHash?: string): string {
    if (!secretHash) return '';
    
    const payloadString = JSON.stringify(payload);
    return crypto
      .createHmac('sha256', secretHash)
      .update(payloadString)
      .digest('hex');
  }

  /**
   * Get active webhooks for developer account
   */
  private async getActiveWebhooks(developerAccountId: string): Promise<any[]> {
    // This would query the database in a real implementation
    return [];
  }

  /**
   * Get webhook configuration
   */
  private async getWebhookConfiguration(webhookId: string): Promise<any> {
    // This would query the database in a real implementation
    return null;
  }

  /**
   * Update delivery status
   */
  private async updateDeliveryStatus(
    webhookId: string, 
    deliveryId: string, 
    status: string, 
    deliveredAt: number,
    errorMessage?: string
  ): Promise<void> {
    // This would update the database in a real implementation
    console.log(`Webhook delivery ${deliveryId} ${status}`);
  }

  /**
   * Log delivery attempt
   */
  private async logDeliveryAttempt(
    webhookId: string, 
    deliveryId: string, 
    details: { status_code: number; response_body: string; successful: boolean }
  ): Promise<void> {
    // This would log to database in a real implementation
    console.log(`Webhook delivery attempt:`, details);
  }

  /**
   * Verify webhook signature
   */
  verifySignature(payload: string, signature: string, secret: string): boolean {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
    
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }
}

export default WebhookService;
