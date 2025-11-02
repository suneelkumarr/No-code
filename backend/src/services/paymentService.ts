import Stripe from 'stripe';
import { randomUUID } from 'crypto';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  maxUsers: number;
  maxProjects: number;
  storageGB: number;
  apiCalls: number;
  supportLevel: 'basic' | 'premium' | 'enterprise';
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account' | 'wallet';
  last4?: string;
  brand?: string;
  expMonth?: number;
  expYear?: number;
  bankName?: string;
  walletType?: string;
}

interface UsageRecord {
  id: string;
  userId: string;
  subscriptionId: string;
  metric: string;
  quantity: number;
  timestamp: Date;
  cost: number;
}

interface Invoice {
  id: string;
  customerId: string;
  subscriptionId?: string;
  amount: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'uncollectible' | 'void';
  dueDate: Date;
  items: InvoiceItem[];
  pdfUrl?: string;
  createdAt: Date;
}

interface InvoiceItem {
  description: string;
  amount: number;
  quantity?: number;
  metadata?: Record<string, any>;
}

interface RefundRequest {
  paymentIntentId: string;
  amount?: number;
  reason: 'duplicate' | 'fraudulent' | 'requested_by_customer';
  metadata?: Record<string, any>;
}

interface Dispute {
  id: string;
  paymentIntentId: string;
  amount: number;
  reason: string;
  status: 'warning_needs_response' | 'warning_under_review' | 'warning_closed' | 'needs_response' | 'under_review' | 'charge_refunded' | 'won' | 'lost';
  createdAt: Date;
  evidence?: Record<string, any>;
}

interface AnalyticsData {
  revenue: {
    daily: Array<{ date: string; amount: number }>;
    monthly: Array<{ month: string; amount: number }>;
    yearly: Array<{ year: string; amount: number }>;
    total: number;
  };
  subscriptions: {
    active: number;
    trial: number;
    cancelled: number;
    churnRate: number;
  };
  customers: {
    total: number;
    new: number;
    returning: number;
  };
  payments: {
    successful: number;
    failed: number;
    pending: number;
    disputeRate: number;
  };
}

interface FraudDetectionResult {
  isHighRisk: boolean;
  riskScore: number;
  factors: string[];
  recommendation: 'approve' | 'review' | 'decline';
  details: Record<string, any>;
}

export class PaymentService {
  private stripe: Stripe;
  private webhookSecret: string;
  
  // Mock database - in production, use actual database
  private customers: Map<string, any> = new Map();
  private subscriptions: Map<string, any> = new Map();
  private paymentMethods: Map<string, PaymentMethod[]> = new Map();
  private usageRecords: Map<string, UsageRecord[]> = new Map();
  private invoices: Map<string, Invoice> = new Map();
  private refunds: Map<string, any> = new Map();
  private disputes: Map<string, Dispute> = new Map();
  private analytics: Map<string, any> = new Map();

  constructor() {
    // Initialize Stripe with API key from environment
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_default', {
      apiVersion: '2024-12-18.acacia',
    });
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_default';
  }

  /**
   * Set up Stripe products, prices, and subscription plans
   */
  async initializeProducts(): Promise<void> {
    const plans: SubscriptionPlan[] = [
      {
        id: 'free',
        name: 'Free',
        description: 'Perfect for getting started',
        price: 0,
        interval: 'month',
        features: ['1 Project', '3 Users', '1GB Storage', '1,000 API calls/month'],
        maxUsers: 3,
        maxProjects: 1,
        storageGB: 1,
        apiCalls: 1000,
        supportLevel: 'basic'
      },
      {
        id: 'basic',
        name: 'Basic',
        description: 'For small teams',
        price: 29,
        interval: 'month',
        features: ['10 Projects', '25 Users', '50GB Storage', '50,000 API calls/month', 'Basic Support'],
        maxUsers: 25,
        maxProjects: 10,
        storageGB: 50,
        apiCalls: 50000,
        supportLevel: 'basic'
      },
      {
        id: 'professional',
        name: 'Professional',
        description: 'For growing businesses',
        price: 99,
        interval: 'month',
        features: ['Unlimited Projects', '100 Users', '500GB Storage', '500,000 API calls/month', 'Premium Support', 'Advanced Analytics'],
        maxUsers: 100,
        maxProjects: -1, // unlimited
        storageGB: 500,
        apiCalls: 500000,
        supportLevel: 'premium'
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        description: 'For large organizations',
        price: 299,
        interval: 'month',
        features: ['Unlimited Everything', 'Unlimited Users', 'Unlimited Storage', 'Unlimited API calls', 'Dedicated Support', 'Custom Integrations'],
        maxUsers: -1,
        maxProjects: -1,
        storageGB: -1,
        apiCalls: -1,
        supportLevel: 'enterprise'
      }
    ];

    for (const plan of plans) {
      try {
        // Create product if not exists
        const product = await this.stripe.products.create({
          name: plan.name,
          description: plan.description,
          metadata: {
            planId: plan.id,
            features: plan.features.join(','),
            maxUsers: plan.maxUsers.toString(),
            maxProjects: plan.maxProjects.toString(),
            storageGB: plan.storageGB.toString(),
            apiCalls: plan.apiCalls.toString(),
            supportLevel: plan.supportLevel
          }
        });

        // Create price
        await this.stripe.prices.create({
          product: product.id,
          unit_amount: plan.price * 100, // Convert to cents
          currency: 'usd',
          recurring: {
            interval: plan.interval,
          },
          metadata: {
            planId: plan.id,
          }
        });

        console.log(`Created product and price for ${plan.name}`);
      } catch (error) {
        console.error(`Error creating product ${plan.name}:`, error);
      }
    }
  }

  /**
   * Create or get a customer
   */
  async createCustomer(email: string, name?: string, metadata?: Record<string, string>): Promise<string> {
    try {
      const customer = await this.stripe.customers.create({
        email,
        name,
        metadata,
      });

      // Store customer in mock database
      this.customers.set(customer.id, {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        metadata: customer.metadata,
        createdAt: new Date(customer.created * 1000),
      });

      return customer.id;
    } catch (error) {
      throw new Error(`Failed to create customer: ${error.message}`);
    }
  }

  /**
   * Create a subscription
   */
  async createSubscription(
    customerId: string,
    priceId: string,
    paymentMethodId?: string,
    metadata?: Record<string, string>
  ): Promise<any> {
    try {
      const subscriptionData: Stripe.SubscriptionCreateParams = {
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
        metadata,
      };

      // Attach payment method if provided
      if (paymentMethodId) {
        await this.stripe.paymentMethods.attach(paymentMethodId, {
          customer: customerId,
        });
      }

      const subscription = await this.stripe.subscriptions.create(subscriptionData);

      // Store subscription in mock database
      this.subscriptions.set(subscription.id, {
        id: subscription.id,
        customerId,
        status: subscription.status,
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        metadata: subscription.metadata,
      });

      return {
        subscriptionId: subscription.id,
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
        status: subscription.status,
      };
    } catch (error) {
      throw new Error(`Failed to create subscription: ${error.message}`);
    }
  }

  /**
   * Modify a subscription
   */
  async modifySubscription(
    subscriptionId: string,
    updates: {
      priceId?: string;
      quantity?: number;
      trialEnd?: number;
      cancelAtPeriodEnd?: boolean;
      metadata?: Record<string, string>;
    }
  ): Promise<any> {
    try {
      const updateData: Stripe.SubscriptionUpdateParams = {
        metadata: updates.metadata,
        cancel_at_period_end: updates.cancelAtPeriodEnd,
      };

      if (updates.priceId) {
        updateData.items = [{ price: updates.priceId }];
      }

      if (updates.trialEnd) {
        updateData.trial_end = updates.trialEnd;
      }

      const subscription = await this.stripe.subscriptions.update(subscriptionId, updateData);

      // Update in mock database
      const existing = this.subscriptions.get(subscriptionId);
      if (existing) {
        this.subscriptions.set(subscriptionId, {
          ...existing,
          status: subscription.status,
          currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          metadata: subscription.metadata,
        });
      }

      return subscription;
    } catch (error) {
      throw new Error(`Failed to modify subscription: ${error.message}`);
    }
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string, cancelAtPeriodEnd: boolean = true): Promise<any> {
    try {
      const subscription = await this.stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: cancelAtPeriodEnd,
      });

      // Update in mock database
      const existing = this.subscriptions.get(subscriptionId);
      if (existing) {
        this.subscriptions.set(subscriptionId, {
          ...existing,
          status: subscription.status,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        });
      }

      return subscription;
    } catch (error) {
      throw new Error(`Failed to cancel subscription: ${error.message}`);
    }
  }

  /**
   * Process one-time payment for components and templates
   */
  async processOneTimePayment(
    customerId: string,
    amount: number,
    currency: string = 'usd',
    description: string,
    metadata?: Record<string, string>
  ): Promise<any> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: amount * 100, // Convert to cents
        currency,
        customer: customerId,
        description,
        metadata,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
      };
    } catch (error) {
      throw new Error(`Failed to process one-time payment: ${error.message}`);
    }
  }

  /**
   * Create usage-based billing with metered pricing
   */
  async recordUsage(
    subscriptionId: string,
    metric: string,
    quantity: number,
    timestamp?: number,
    metadata?: Record<string, string>
  ): Promise<any> {
    try {
      // In a real implementation, you'd need to create metered prices first
      const usageRecord = await this.stripe.subscriptionItems.createUsageRecord(
        subscriptionId, // This should be the subscription item ID in real implementation
        {
          quantity,
          timestamp: timestamp || Math.floor(Date.now() / 1000),
          action: 'increment',
          metadata,
        }
      );

      // Store usage record
      const usageId = randomUUID();
      const record: UsageRecord = {
        id: usageId,
        userId: metadata?.userId || '',
        subscriptionId,
        metric,
        quantity,
        timestamp: new Date(timestamp * 1000 || Date.now()),
        cost: quantity * 0.01, // Mock cost calculation
      };

      const existing = this.usageRecords.get(subscriptionId) || [];
      existing.push(record);
      this.usageRecords.set(subscriptionId, existing);

      return usageRecord;
    } catch (error) {
      throw new Error(`Failed to record usage: ${error.message}`);
    }
  }

  /**
   * Manage payment methods
   */
  async getPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    try {
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      const formattedMethods: PaymentMethod[] = paymentMethods.data.map(pm => ({
        id: pm.id,
        type: pm.type as 'card',
        last4: pm.card?.last4,
        brand: pm.card?.brand,
        expMonth: pm.card?.exp_month,
        expYear: pm.card?.exp_year,
      }));

      // Store in mock database
      this.paymentMethods.set(customerId, formattedMethods);

      return formattedMethods;
    } catch (error) {
      throw new Error(`Failed to get payment methods: ${error.message}`);
    }
  }

  async addPaymentMethod(
    customerId: string,
    paymentMethodId: string,
    setAsDefault: boolean = false
  ): Promise<PaymentMethod> {
    try {
      await this.stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });

      if (setAsDefault) {
        await this.stripe.customers.update(customerId, {
          invoice_settings: {
            default_payment_method: paymentMethodId,
          },
        });
      }

      const paymentMethod = await this.stripe.paymentMethods.retrieve(paymentMethodId);

      const formatted: PaymentMethod = {
        id: paymentMethod.id,
        type: paymentMethod.type as 'card',
        last4: paymentMethod.card?.last4,
        brand: paymentMethod.card?.brand,
        expMonth: paymentMethod.card?.exp_month,
        expYear: paymentMethod.card?.exp_year,
      };

      // Update mock database
      const existing = this.paymentMethods.get(customerId) || [];
      existing.push(formatted);
      this.paymentMethods.set(customerId, existing);

      return formatted;
    } catch (error) {
      throw new Error(`Failed to add payment method: ${error.message}`);
    }
  }

  async removePaymentMethod(paymentMethodId: string): Promise<void> {
    try {
      await this.stripe.paymentMethods.detach(paymentMethodId);
    } catch (error) {
      throw new Error(`Failed to remove payment method: ${error.message}`);
    }
  }

  /**
   * Handle webhooks for payment events
   */
  async handleWebhook(payload: string, signature: string): Promise<void> {
    try {
      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        this.webhookSecret
      );

      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
          break;
        case 'payment_intent.payment_failed':
          await this.handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
          break;
        case 'customer.subscription.created':
          await this.handleSubscriptionCreated(event.data.object as Stripe.Subscription);
          break;
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;
        case 'invoice.payment_succeeded':
          await this.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
          break;
        case 'charge.dispute.created':
          await this.handleDisputeCreated(event.data.object as Stripe.Dispute);
          break;
        case 'charge.refunded':
          await this.handleChargeRefunded(event.data.object as Stripe.Charge);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Webhook error:', error.message);
      throw error;
    }
  }

  private async handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    console.log('Payment succeeded:', paymentIntent.id);
    // Update analytics, send confirmation email, etc.
  }

  private async handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    console.log('Payment failed:', paymentIntent.id);
    // Send failure notification, update customer record, etc.
  }

  private async handleSubscriptionCreated(subscription: Stripe.Subscription): Promise<void> {
    console.log('Subscription created:', subscription.id);
    // Activate user account, send welcome email, etc.
  }

  private async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
    console.log('Subscription updated:', subscription.id);
    // Update user permissions, send notification, etc.
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
    console.log('Subscription deleted:', subscription.id);
    // Downgrade user account, send cancellation email, etc.
  }

  private async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
    console.log('Invoice paid:', invoice.id);
    // Send receipt, update billing records, etc.
  }

  private async handleDisputeCreated(dispute: Stripe.Dispute): Promise<void> {
    console.log('Dispute created:', dispute.id);
    // Store dispute information, notify support team, etc.
  }

  private async handleChargeRefunded(charge: Stripe.Charge): Promise<void> {
    console.log('Charge refunded:', charge.id);
    // Update refund records, notify customer, etc.
  }

  /**
   * Generate invoices and payment receipts
   */
  async generateInvoice(customerId: string, subscriptionId?: string): Promise<Invoice> {
    try {
      const invoice = await this.stripe.invoices.create({
        customer: customerId,
        subscription: subscriptionId,
        auto_advance: false,
      });

      const formattedInvoice: Invoice = {
        id: invoice.id,
        customerId,
        subscriptionId,
        amount: invoice.amount_due / 100,
        currency: invoice.currency,
        status: invoice.status as any,
        dueDate: new Date(invoice.due_date ? invoice.due_date * 1000 : Date.now()),
        items: invoice.lines.data.map(line => ({
          description: line.description || 'Subscription',
          amount: line.amount / 100,
          quantity: line.quantity,
          metadata: line.metadata,
        })),
        createdAt: new Date(invoice.created * 1000),
      };

      this.invoices.set(invoice.id, formattedInvoice);

      return formattedInvoice;
    } catch (error) {
      throw new Error(`Failed to generate invoice: ${error.message}`);
    }
  }

  async getInvoice(invoiceId: string): Promise<Invoice | null> {
    return this.invoices.get(invoiceId) || null;
  }

  async getCustomerInvoices(customerId: string): Promise<Invoice[]> {
    try {
      const invoices = await this.stripe.invoices.list({
        customer: customerId,
        limit: 100,
      });

      return invoices.data.map(invoice => ({
        id: invoice.id,
        customerId,
        subscriptionId: invoice.subscription as string,
        amount: invoice.amount_due / 100,
        currency: invoice.currency,
        status: invoice.status as any,
        dueDate: new Date(invoice.due_date ? invoice.due_date * 1000 : Date.now()),
        items: invoice.lines.data.map(line => ({
          description: line.description || 'Subscription',
          amount: line.amount / 100,
          quantity: line.quantity,
          metadata: line.metadata,
        })),
        createdAt: new Date(invoice.created * 1000),
      }));
    } catch (error) {
      throw new Error(`Failed to get customer invoices: ${error.message}`);
    }
  }

  /**
   * Payment analytics and financial reporting
   */
  async getAnalytics(startDate?: Date, endDate?: Date): Promise<AnalyticsData> {
    const start = startDate ? Math.floor(startDate.getTime() / 1000) : Math.floor(Date.now() / 1000) - 30 * 24 * 60 * 60;
    const end = endDate ? Math.floor(endDate.getTime() / 1000) : Math.floor(Date.now() / 1000);

    try {
      const charges = await this.stripe.charges.list({
        created: { gte: start, lte: end },
        limit: 100,
      });

      const invoices = await this.stripe.invoices.list({
        created: { gte: start, lte: end },
        limit: 100,
      });

      const subscriptions = await this.stripe.subscriptions.list({
        created: { gte: start, lte: end },
        limit: 100,
      });

      const customers = await this.stripe.customers.list({
        created: { gte: start, lte: end },
        limit: 100,
      });

      // Calculate analytics
      const totalRevenue = charges.data.reduce((sum, charge) => sum + (charge.amount / 100), 0);
      
      // Mock daily, monthly, yearly breakdown
      const dailyRevenue: Array<{ date: string; amount: number }> = [];
      const monthlyRevenue: Array<{ month: string; amount: number }> = [];
      const yearlyRevenue: Array<{ year: string; amount: number }> = [];

      // Generate mock data for demonstration
      for (let i = 0; i < 30; i++) {
        dailyRevenue.push({
          date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          amount: Math.random() * 1000 + 500,
        });
      }

      return {
        revenue: {
          daily: dailyRevenue,
          monthly: monthlyRevenue,
          yearly: yearlyRevenue,
          total: totalRevenue,
        },
        subscriptions: {
          active: subscriptions.data.filter(s => s.status === 'active').length,
          trial: subscriptions.data.filter(s => s.status === 'trialing').length,
          cancelled: subscriptions.data.filter(s => s.status === 'canceled').length,
          churnRate: 5.2, // Mock churn rate
        },
        customers: {
          total: customers.data.length,
          new: customers.data.filter(c => c.created >= start).length,
          returning: customers.data.filter(c => c.created < start).length,
        },
        payments: {
          successful: charges.data.filter(c => c.status === 'succeeded').length,
          failed: charges.data.filter(c => c.status === 'failed').length,
          pending: charges.data.filter(c => c.status === 'pending').length,
          disputeRate: 2.1, // Mock dispute rate
        },
      };
    } catch (error) {
      throw new Error(`Failed to get analytics: ${error.message}`);
    }
  }

  /**
   * Refund management
   */
  async createRefund(refundRequest: RefundRequest): Promise<any> {
    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: refundRequest.paymentIntentId,
        amount: refundRequest.amount ? refundRequest.amount * 100 : undefined,
        reason: refundRequest.reason,
        metadata: refundRequest.metadata,
      });

      // Store refund in mock database
      this.refunds.set(refund.id, {
        id: refund.id,
        ...refundRequest,
        createdAt: new Date(refund.created * 1000),
        status: refund.status,
      });

      return refund;
    } catch (error) {
      throw new Error(`Failed to create refund: ${error.message}`);
    }
  }

  /**
   * Dispute management
   */
  async handleDispute(disputeId: string, action: 'accept' | 'submit_evidence' | 'close'): Promise<any> {
    try {
      if (action === 'accept') {
        return await this.stripe.disputes.update(disputeId, {
          evidence: { uncategorized_text: 'Accepted dispute' },
        });
      } else if (action === 'close') {
        return await this.stripe.disputes.update(disputeId, {
          evidence: { uncategorized_text: 'Closing dispute' },
        });
      }

      return { message: 'Dispute action completed' };
    } catch (error) {
      throw new Error(`Failed to handle dispute: ${error.message}`);
    }
  }

  async getDisputes(): Promise<Dispute[]> {
    try {
      const disputes = await this.stripe.disputes.list({ limit: 100 });
      
      return disputes.data.map(dispute => ({
        id: dispute.id,
        paymentIntentId: dispute.payment_intent as string,
        amount: dispute.amount / 100,
        reason: dispute.reason,
        status: dispute.status as any,
        createdAt: new Date(dispute.created * 1000),
        evidence: dispute.evidence,
      }));
    } catch (error) {
      throw new Error(`Failed to get disputes: ${error.message}`);
    }
  }

  /**
   * Payment security and fraud detection
   */
  async detectFraud(
    amount: number,
    currency: string,
    customerId?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<FraudDetectionResult> {
    // Mock fraud detection - in production, integrate with Stripe Radar or other service
    let riskScore = 0;
    const factors: string[] = [];

    // Check for high-value transactions
    if (amount > 1000) {
      riskScore += 30;
      factors.push('High-value transaction');
    }

    // Check for multiple transactions in short time
    // In real implementation, check customer's transaction history

    // Check IP geolocation
    // In real implementation, check IP address against known fraud patterns

    // Check user agent
    if (userAgent && userAgent.includes('bot')) {
      riskScore += 50;
      factors.push('Suspicious user agent');
    }

    const isHighRisk = riskScore > 60;
    let recommendation: 'approve' | 'review' | 'decline';

    if (riskScore <= 30) {
      recommendation = 'approve';
    } else if (riskScore <= 60) {
      recommendation = 'review';
    } else {
      recommendation = 'decline';
    }

    return {
      isHighRisk,
      riskScore,
      factors,
      recommendation,
      details: {
        amount,
        currency,
        customerId,
        ipAddress,
        userAgent,
      },
    };
  }

  /**
   * Payment method support for wallets and bank transfers
   */
  async getPaymentMethodTypes(): Promise<{ type: string; enabled: boolean; description: string }[]> {
    return [
      { type: 'card', enabled: true, description: 'Credit and debit cards' },
      { type: 'wallet', enabled: true, description: 'Apple Pay, Google Pay' },
      { type: 'bank_transfer', enabled: true, description: 'ACH bank transfers' },
      { type: 'buy_now_pay_later', enabled: true, description: 'Affirm, Klarna' },
    ];
  }

  /**
   * Helper methods for API access
   */
  getStripeInstance(): Stripe {
    return this.stripe;
  }

  /**
   * Get subscription plans
   */
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return [
      {
        id: 'free',
        name: 'Free',
        description: 'Perfect for getting started',
        price: 0,
        interval: 'month',
        features: ['1 Project', '3 Users', '1GB Storage', '1,000 API calls/month'],
        maxUsers: 3,
        maxProjects: 1,
        storageGB: 1,
        apiCalls: 1000,
        supportLevel: 'basic'
      },
      {
        id: 'basic',
        name: 'Basic',
        description: 'For small teams',
        price: 29,
        interval: 'month',
        features: ['10 Projects', '25 Users', '50GB Storage', '50,000 API calls/month', 'Basic Support'],
        maxUsers: 25,
        maxProjects: 10,
        storageGB: 50,
        apiCalls: 50000,
        supportLevel: 'basic'
      },
      {
        id: 'professional',
        name: 'Professional',
        description: 'For growing businesses',
        price: 99,
        interval: 'month',
        features: ['Unlimited Projects', '100 Users', '500GB Storage', '500,000 API calls/month', 'Premium Support', 'Advanced Analytics'],
        maxUsers: 100,
        maxProjects: -1,
        storageGB: 500,
        apiCalls: 500000,
        supportLevel: 'premium'
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        description: 'For large organizations',
        price: 299,
        interval: 'month',
        features: ['Unlimited Everything', 'Unlimited Users', 'Unlimited Storage', 'Unlimited API calls', 'Dedicated Support', 'Custom Integrations'],
        maxUsers: -1,
        maxProjects: -1,
        storageGB: -1,
        apiCalls: -1,
        supportLevel: 'enterprise'
      }
    ];
  }
}

export default PaymentService;