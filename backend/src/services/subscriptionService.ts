import { Pool, PoolClient } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface SubscriptionPlan {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  price_monthly: number;
  price_yearly: number;
  currency: string;
  features: string[];
  limits: Record<string, number>;
  is_active: boolean;
  is_trial_plan: boolean;
  trial_duration_days?: number;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: 'inactive' | 'trial' | 'active' | 'past_due' | 'canceled' | 'unpaid' | 'in_grace_period';
  current_period_start?: Date;
  current_period_end?: Date;
  cancel_at_period_end: boolean;
  canceled_at?: Date;
  trial_start?: Date;
  trial_end?: Date;
  metadata?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
  plan?: SubscriptionPlan;
}

export interface UsageRecord {
  id: string;
  subscription_id: string;
  user_id: string;
  metric_name: string;
  metric_value: number;
  period_start: Date;
  period_end: Date;
  reset_at_period_end: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface BillingCycle {
  id: string;
  subscription_id: string;
  user_id: string;
  plan_id: string;
  period_start: Date;
  period_end: Date;
  amount_charged: number;
  currency: string;
  status: 'pending' | 'processing' | 'paid' | 'failed' | 'canceled' | 'refunded';
  invoice_url?: string;
  invoice_id?: string;
  paid_at?: Date;
  failed_at?: Date;
  retry_count: number;
  proration_amount: number;
  metadata?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

export interface ChurnPrediction {
  id: string;
  user_id: string;
  subscription_id: string;
  churn_score: number;
  risk_level: 'low' | 'medium' | 'high';
  factors: Record<string, any>;
  prediction_date: Date;
  is_active: boolean;
  created_at: Date;
}

export interface UpgradeDowngradeOptions {
  new_plan_id: string;
  prorate: boolean;
  prorate_immediately: boolean;
  effective_date?: Date;
}

export interface SubscriptionAnalytics {
  total_subscribers: number;
  mrr: number;
  arr: number;
  churn_rate: number;
  ltv: number;
  conversion_rate: number;
  trial_conversion_rate: number;
  plan_distribution: Record<string, number>;
  monthly_growth: number;
  revenue_by_plan: Record<string, number>;
}

export class SubscriptionService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Get all active subscription plans
   */
  async getPlans(includeInactive = false): Promise<SubscriptionPlan[]> {
    const query = includeInactive 
      ? 'SELECT * FROM subscription_plans ORDER BY sort_order'
      : 'SELECT * FROM subscription_plans WHERE is_active = true ORDER BY sort_order';
    
    const result = await this.pool.query(query);
    return result.rows.map(this.mapPlanRow);
  }

  /**
   * Get subscription plan by ID
   */
  async getPlan(planId: string): Promise<SubscriptionPlan | null> {
    const result = await this.pool.query(
      'SELECT * FROM subscription_plans WHERE id = $1',
      [planId]
    );
    
    return result.rows.length ? this.mapPlanRow(result.rows[0]) : null;
  }

  /**
   * Create a new subscription for a user
   */
  async createSubscription(
    userId: string, 
    planId: string, 
    options: {
      trial_days?: number;
      immediate_billing?: boolean;
      metadata?: Record<string, any>;
    } = {}
  ): Promise<Subscription> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');

      // Get the plan details
      const planResult = await client.query(
        'SELECT * FROM subscription_plans WHERE id = $1 AND is_active = true',
        [planId]
      );
      
      if (planResult.rows.length === 0) {
        throw new Error('Plan not found or inactive');
      }

      const plan = this.mapPlanRow(planResult.rows[0]);
      const now = new Date();
      let trialStart: Date | undefined;
      let trialEnd: Date | undefined;
      let periodStart: Date;
      let periodEnd: Date;

      // Handle trial period
      if (options.trial_days && plan.trial_duration_days) {
        trialStart = now;
        trialEnd = new Date(now.getTime() + plan.trial_duration_days * 24 * 60 * 60 * 1000);
        periodStart = trialEnd;
      } else if (plan.is_trial_plan) {
        trialStart = now;
        trialEnd = new Date(now.getTime() + (plan.trial_duration_days || 14) * 24 * 60 * 60 * 1000);
        periodStart = trialEnd;
      } else if (options.immediate_billing) {
        periodStart = now;
      } else {
        periodStart = now;
      }

      periodEnd = new Date(periodStart.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days

      // Create subscription
      const subscriptionResult = await client.query(
        `INSERT INTO subscriptions (
          user_id, plan_id, status, current_period_start, current_period_end,
          trial_start, trial_end, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [
          userId,
          planId,
          trialEnd ? 'trial' : 'active',
          periodStart,
          periodEnd,
          trialStart,
          trialEnd,
          options.metadata
        ]
      );

      const subscription = this.mapSubscriptionRow(subscriptionResult.rows[0]);
      subscription.plan = plan;

      // Set up feature gates based on plan
      if (plan.features.length > 0) {
        const featureGateInserts = plan.features.map(feature =>
          `('${subscription.id}', '${feature}', true)`
        ).join(', ');

        await client.query(
          `INSERT INTO feature_gates (subscription_id, feature_key, is_enabled)
           VALUES ${featureGateInserts}`
        );
      }

      // Create initial billing cycle if not a trial
      if (!trialEnd && options.immediate_billing) {
        await this.createBillingCycle(client, subscription, plan, periodStart, periodEnd);
      }

      await client.query('COMMIT');
      return subscription;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get user's active subscription
   */
  async getUserSubscription(userId: string): Promise<Subscription | null> {
    const result = await this.pool.query(
      `SELECT s.*, p.* FROM subscriptions s
       JOIN subscription_plans p ON s.plan_id = p.id
       WHERE s.user_id = $1
       AND s.status IN ('trial', 'active', 'past_due', 'in_grace_period')
       ORDER BY s.created_at DESC
       LIMIT 1`,
      [userId]
    );

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    const subscription = this.mapSubscriptionRow(row);
    subscription.plan = this.mapPlanRow(row);
    
    return subscription;
  }

  /**
   * Upgrade or downgrade a subscription
   */
  async changeSubscription(
    subscriptionId: string, 
    options: UpgradeDowngradeOptions
  ): Promise<Subscription> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');

      // Get current subscription and plan
      const currentSubResult = await client.query(
        'SELECT * FROM subscriptions WHERE id = $1',
        [subscriptionId]
      );

      if (currentSubResult.rows.length === 0) {
        throw new Error('Subscription not found');
      }

      const currentSub = this.mapSubscriptionRow(currentSubResult.rows[0]);
      const newPlan = await this.getPlan(options.new_plan_id);

      if (!newPlan) {
        throw new Error('New plan not found');
      }

      // Calculate proration if requested
      let prorationAmount = 0;
      const now = new Date();

      if (options.prorate && currentSub.current_period_end) {
        const daysRemaining = Math.max(1, Math.ceil(
          (currentSub.current_period_end.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
        ));
        const currentPlan = await this.getPlan(currentSub.plan_id);
        
        if (currentPlan) {
          const dailyRate = (currentPlan.price_monthly / 30);
          prorationAmount = dailyRate * daysRemaining;
        }
      }

      // Update subscription
      const updateQuery = `
        UPDATE subscriptions 
        SET plan_id = $1, 
            status = CASE WHEN status = 'trial' THEN 'trial' ELSE 'active' END,
            updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;

      const updateResult = await client.query(updateQuery, [options.new_plan_id, subscriptionId]);
      const updatedSub = this.mapSubscriptionRow(updateResult.rows[0]);
      updatedSub.plan = newPlan;

      // Update feature gates
      await client.query('DELETE FROM feature_gates WHERE subscription_id = $1', [subscriptionId]);

      if (newPlan.features.length > 0) {
        const featureGateInserts = newPlan.features.map(feature =>
          `('${subscriptionId}', '${feature}', true)`
        ).join(', ');

        await client.query(
          `INSERT INTO feature_gates (subscription_id, feature_key, is_enabled)
           VALUES ${featureGateInserts}`
        );
      }

      // Create proration billing cycle if applicable
      if (prorationAmount > 0) {
        await this.createBillingCycle(client, updatedSub, newPlan, now, now, {
          proration_amount: prorationAmount,
          metadata: { type: 'proration', old_plan: currentSub.plan_id }
        });
      }

      await client.query('COMMIT');
      return updatedSub;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(
    subscriptionId: string, 
    cancelAtPeriodEnd = true,
    reason?: string
  ): Promise<Subscription> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');

      const updateQuery = cancelAtPeriodEnd 
        ? 'UPDATE subscriptions SET cancel_at_period_end = true, updated_at = NOW() WHERE id = $1 RETURNING *'
        : `UPDATE subscriptions SET status = 'canceled', canceled_at = NOW(), updated_at = NOW() WHERE id = $1 RETURNING *`;

      const result = await client.query(updateQuery, [subscriptionId]);

      if (result.rows.length === 0) {
        throw new Error('Subscription not found');
      }

      const subscription = this.mapSubscriptionRow(result.rows[0]);

      // Track cancellation event
      await client.query(
        'INSERT INTO subscription_events (subscription_id, user_id, event_type, event_data) VALUES ($1, $2, $3, $4)',
        [subscriptionId, subscription.user_id, 'subscription_canceled', { reason, cancel_at_period_end }]
      );

      await client.query('COMMIT');
      return subscription;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Reactivate a subscription
   */
  async reactivateSubscription(subscriptionId: string): Promise<Subscription> {
    const result = await this.pool.query(
      'UPDATE subscriptions SET status = \'active\', cancel_at_period_end = false, updated_at = NOW() WHERE id = $1 RETURNING *',
      [subscriptionId]
    );

    if (result.rows.length === 0) {
      throw new Error('Subscription not found');
    }

    return this.mapSubscriptionRow(result.rows[0]);
  }

  /**
   * Track usage for a metric
   */
  async trackUsage(
    userId: string,
    subscriptionId: string,
    metricName: string,
    value: number,
    periodStart?: Date,
    periodEnd?: Date
  ): Promise<void> {
    const now = new Date();
    const start = periodStart || new Date(now.getFullYear(), now.getMonth(), 1);
    const end = periodEnd || new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Insert or update usage record
    await this.pool.query(`
      INSERT INTO subscription_usage (
        subscription_id, user_id, metric_name, metric_value, period_start, period_end
      ) VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (subscription_id, metric_name, period_start, period_end)
      DO UPDATE SET 
        metric_value = subscription_usage.metric_value + $4,
        updated_at = NOW()
    `, [subscriptionId, userId, metricName, value, start, end]);
  }

  /**
   * Get usage for a user and metric
   */
  async getUsage(
    userId: string,
    metricName: string,
    periodStart?: Date,
    periodEnd?: Date
  ): Promise<number> {
    const now = new Date();
    const start = periodStart || new Date(now.getFullYear(), now.getMonth(), 1);
    const end = periodEnd || new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const result = await this.pool.query(
      'SELECT COALESCE(SUM(metric_value), 0) as total FROM subscription_usage WHERE user_id = $1 AND metric_name = $2 AND period_start >= $3 AND period_end <= $4',
      [userId, metricName, start, end]
    );

    return parseInt(result.rows[0].total) || 0;
  }

  /**
   * Check if user has access to a feature
   */
  async hasFeatureAccess(userId: string, featureKey: string): Promise<boolean> {
    const result = await this.pool.query(
      `SELECT fg.is_enabled 
       FROM feature_gates fg
       JOIN subscriptions s ON fg.subscription_id = s.id
       WHERE s.user_id = $1 
       AND s.status IN ('trial', 'active')
       AND fg.feature_key = $2`,
      [userId, featureKey]
    );

    return result.rows.length > 0 && result.rows[0].is_enabled;
  }

  /**
   * Check if user is within usage limits
   */
  async checkUsageLimits(userId: string): Promise<{
    within_limits: boolean;
    exceeded_metrics: string[];
    usage_details: Record<string, { current: number; limit: number }>;
  }> {
    // Get user's subscription and plan
    const subscription = await this.getUserSubscription(userId);
    if (!subscription || !subscription.plan) {
      return {
        within_limits: false,
        exceeded_metrics: [],
        usage_details: {}
      };
    }

    const limits = subscription.plan.limits;
    const usageDetails: Record<string, { current: number; limit: number }> = {};
    const exceededMetrics: string[] = [];

    for (const [metricName, limit] of Object.entries(limits)) {
      if (limit === -1) continue; // Unlimited

      const currentUsage = await this.getUsage(userId, metricName);
      usageDetails[metricName] = { current: currentUsage, limit };

      if (currentUsage > limit) {
        exceededMetrics.push(metricName);
      }
    }

    return {
      within_limits: exceededMetrics.length === 0,
      exceeded_metrics: exceededMetrics,
      usage_details: usageDetails
    };
  }

  /**
   * Get subscription analytics
   */
  async getAnalytics(dateRange?: { start: Date; end: Date }): Promise<SubscriptionAnalytics> {
    const client = await this.pool.connect();
    
    try {
      // Default to last 30 days if no range specified
      const end = dateRange?.end || new Date();
      const start = dateRange?.start || new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Total subscribers
      const totalSubscribersResult = await client.query(
        'SELECT COUNT(*) as count FROM subscriptions WHERE status = \'active\''
      );

      // MRR calculation
      const mrrResult = await client.query(`
        SELECT SUM(p.price_monthly) as mrr
        FROM subscriptions s
        JOIN subscription_plans p ON s.plan_id = p.id
        WHERE s.status = 'active'
      `);

      // Plan distribution
      const planDistributionResult = await client.query(`
        SELECT p.name, COUNT(*) as count
        FROM subscriptions s
        JOIN subscription_plans p ON s.plan_id = p.id
        WHERE s.status = 'active'
        GROUP BY p.name
      `);

      // Churn rate calculation
      const churnRateResult = await client.query(`
        SELECT 
          (COUNT(CASE WHEN s.status = 'canceled' THEN 1 END)::DECIMAL / 
           COUNT(CASE WHEN s.created_at >= $1 THEN 1 END)) * 100 as churn_rate
        FROM subscriptions s
        WHERE s.created_at >= $1
      `, [start]);

      // Trial conversion rate
      const trialConversionResult = await client.query(`
        SELECT 
          (COUNT(CASE WHEN s.status = 'active' THEN 1 END)::DECIMAL / 
           COUNT(CASE WHEN s.status = 'trial' THEN 1 END)) * 100 as conversion_rate
        FROM subscriptions s
        WHERE s.created_at >= $1
      `, [start]);

      // Revenue by plan
      const revenueByPlanResult = await client.query(`
        SELECT p.name, SUM(p.price_monthly) as revenue
        FROM subscriptions s
        JOIN subscription_plans p ON s.plan_id = p.id
        WHERE s.status = 'active'
        GROUP BY p.name
      `, []);

      const planDistribution: Record<string, number> = {};
      planDistributionResult.rows.forEach(row => {
        planDistribution[row.name] = parseInt(row.count);
      });

      const revenueByPlan: Record<string, number> = {};
      revenueByPlanResult.rows.forEach(row => {
        revenueByPlan[row.name] = parseFloat(row.revenue) || 0;
      });

      return {
        total_subscribers: parseInt(totalSubscribersResult.rows[0].count),
        mrr: parseFloat(mrrResult.rows[0].mrr) || 0,
        arr: (parseFloat(mrrResult.rows[0].mrr) || 0) * 12,
        churn_rate: parseFloat(churnRateResult.rows[0].churn_rate) || 0,
        ltv: 0, // Would need additional data to calculate
        conversion_rate: parseFloat(trialConversionResult.rows[0].conversion_rate) || 0,
        trial_conversion_rate: 0, // Would need specific trial data
        plan_distribution: planDistribution,
        monthly_growth: 0, // Would need historical data
        revenue_by_plan: revenueByPlan
      };

    } finally {
      client.release();
    }
  }

  /**
   * Update churn predictions
   */
  async updateChurnPredictions(): Promise<void> {
    // This would typically be called by a scheduled job
    await this.pool.query('SELECT update_churn_predictions()');
  }

  /**
   * Get churn predictions for users
   */
  async getChurnPredictions(riskLevel?: 'low' | 'medium' | 'high'): Promise<ChurnPrediction[]> {
    let query = 'SELECT * FROM churn_prediction WHERE is_active = true';
    const params: any[] = [];

    if (riskLevel) {
      query += ' WHERE risk_level = $1';
      params.push(riskLevel);
    }

    const result = await this.pool.query(query, params);
    return result.rows.map(this.mapChurnPredictionRow);
  }

  /**
   * Create retention campaign
   */
  async createRetentionCampaign(
    userId: string,
    subscriptionId: string,
    campaign: {
      type: string;
      offer_type: string;
      discount_percentage?: number;
      discount_amount?: number;
      valid_until: Date;
    }
  ): Promise<void> {
    await this.pool.query(
      `INSERT INTO retention_campaigns (
        user_id, subscription_id, campaign_type, offer_type, 
        discount_percentage, discount_amount, valid_until
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        subscriptionId,
        campaign.type,
        campaign.offer_type,
        campaign.discount_percentage,
        campaign.discount_amount,
        campaign.valid_until
      ]
    );
  }

  /**
   * Get billing cycles for a subscription
   */
  async getBillingCycles(subscriptionId: string): Promise<BillingCycle[]> {
    const result = await this.pool.query(
      'SELECT * FROM billing_cycles WHERE subscription_id = $1 ORDER BY period_start DESC',
      [subscriptionId]
    );

    return result.rows.map(this.mapBillingCycleRow);
  }

  /**
   * Private helper methods
   */
  private async createBillingCycle(
    client: PoolClient,
    subscription: Subscription,
    plan: SubscriptionPlan,
    periodStart: Date,
    periodEnd: Date,
    options: { proration_amount?: number; metadata?: Record<string, any> } = {}
  ): Promise<void> {
    await client.query(
      `INSERT INTO billing_cycles (
        subscription_id, user_id, plan_id, period_start, period_end,
        amount_charged, proration_amount, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        subscription.id,
        subscription.user_id,
        subscription.plan_id,
        periodStart,
        periodEnd,
        plan.price_monthly,
        options.proration_amount || 0,
        options.metadata
      ]
    );
  }

  private mapPlanRow(row: any): SubscriptionPlan {
    return {
      id: row.id,
      name: row.name,
      display_name: row.display_name,
      description: row.description,
      price_monthly: parseFloat(row.price_monthly),
      price_yearly: parseFloat(row.price_yearly),
      currency: row.currency,
      features: row.features || [],
      limits: row.limits || {},
      is_active: row.is_active,
      is_trial_plan: row.is_trial_plan,
      trial_duration_days: row.trial_duration_days,
      sort_order: row.sort_order,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }

  private mapSubscriptionRow(row: any): Subscription {
    return {
      id: row.id,
      user_id: row.user_id,
      plan_id: row.plan_id,
      status: row.status,
      current_period_start: row.current_period_start,
      current_period_end: row.current_period_end,
      cancel_at_period_end: row.cancel_at_period_end,
      canceled_at: row.canceled_at,
      trial_start: row.trial_start,
      trial_end: row.trial_end,
      metadata: row.metadata,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }

  private mapBillingCycleRow(row: any): BillingCycle {
    return {
      id: row.id,
      subscription_id: row.subscription_id,
      user_id: row.user_id,
      plan_id: row.plan_id,
      period_start: row.period_start,
      period_end: row.period_end,
      amount_charged: parseFloat(row.amount_charged),
      currency: row.currency,
      status: row.status,
      invoice_url: row.invoice_url,
      invoice_id: row.invoice_id,
      paid_at: row.paid_at,
      failed_at: row.failed_at,
      retry_count: row.retry_count,
      proration_amount: parseFloat(row.proration_amount),
      metadata: row.metadata,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }

  private mapChurnPredictionRow(row: any): ChurnPrediction {
    return {
      id: row.id,
      user_id: row.user_id,
      subscription_id: row.subscription_id,
      churn_score: parseFloat(row.churn_score),
      risk_level: row.risk_level,
      factors: row.factors,
      prediction_date: row.prediction_date,
      is_active: row.is_active,
      created_at: row.created_at
    };
  }
}