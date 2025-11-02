import { Pool } from 'pg';

export interface RevenueCalculation {
    grossAmount: number;
    commissionRate: number;
    commissionAmount: number;
    royaltyRate: number;
    royaltyAmount: number;
    processingFee: number;
    taxAmount: number;
    netPayout: number;
}

export interface RoyaltyTier {
    minAmount?: number;
    maxAmount?: number;
    rate: number;
}

export interface PaymentMethod {
    id: string;
    type: 'bank_transfer' | 'paypal' | 'stripe' | 'crypto';
    isDefault: boolean;
    details: any;
    verificationStatus: 'pending' | 'verified' | 'failed';
}

export interface TransactionData {
    buyerId: string;
    contentId: string;
    amount: number;
    currency?: string;
    paymentMethod: string;
    processor: string;
    processorTransactionId?: string;
}

export interface PayoutSchedule {
    creatorId: string;
    amount: number;
    method: PaymentMethod;
    scheduledFor: Date;
}

export interface AnalyticsData {
    period: string;
    startDate: Date;
    endDate: Date;
    totalRevenue: number;
    totalTransactions: number;
    averageTransactionValue: number;
    commissionPaid: number;
    topPerformingContent: Array<{
        id: string;
        title: string;
        revenue: number;
        sales: number;
    }>;
    growthRate: number;
    forecast: {
        nextPeriod: number;
        confidence: number;
    };
}

export interface TaxReport {
    reportType: 'annual' | 'quarterly' | 'monthly';
    taxYear: number;
    taxQuarter?: number;
    totalRevenue: number;
    totalCommission: number;
    totalProcessingFees: number;
    netRevenue: number;
    taxWithholding: number;
    reportData: any;
}

export class RevenueService {
    private pool: Pool;

    constructor() {
        this.pool = new Pool({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            database: process.env.DB_NAME || 'revenue_db',
            user: process.env.DB_USERNAME || 'postgres',
            password: process.env.DB_PASSWORD,
            ssl: process.env.NODE_ENV === 'production'
        });
    }

    /**
     * Calculate revenue distribution for a transaction
     */
    async calculateRevenue(data: TransactionData): Promise<RevenueCalculation> {
        const { buyerId, contentId, amount } = data;

        // Get content and creator details
        const contentQuery = `
            SELECT c.*, cp.default_royalty_rate, cp.custom_royalty_tiers, cp.tax_country
            FROM content_items c
            JOIN creator_profiles cp ON c.creator_id = cp.id
            WHERE c.id = $1 AND c.status = 'active'
        `;
        
        const contentResult = await this.pool.query(contentQuery, [contentId]);
        if (contentResult.rows.length === 0) {
            throw new Error('Content item not found or inactive');
        }

        const content = contentResult.rows[0];
        let royaltyRate = content.royalty_rate || content.default_royalty_rate;
        
        // Apply custom royalty tiers if configured
        if (content.custom_royalty_tiers && content.custom_royalty_tiers.length > 0) {
            const tiers: RoyaltyTier[] = content.custom_royalty_tiers;
            const applicableTier = tiers.find(tier => {
                const meetsMin = !tier.minAmount || amount >= tier.minAmount;
                const meetsMax = !tier.maxAmount || amount <= tier.maxAmount;
                return meetsMin && meetsMax;
            });
            
            if (applicableTier) {
                royaltyRate = applicableTier.rate;
            }
        }

        // Get applicable commission rate
        const commissionRate = await this.getApplicableCommissionRate(content.creator_id);
        
        // Calculate amounts
        const commissionAmount = (amount * commissionRate) / 100;
        const royaltyAmount = (amount * royaltyRate) / 100;
        const processingFee = await this.calculateProcessingFee(amount, data.paymentMethod);
        const taxAmount = await this.calculateTaxAmount(
            royaltyAmount,
            content.tax_country || 'US'
        );
        
        const netPayout = royaltyAmount - taxAmount;

        return {
            grossAmount: amount,
            commissionRate,
            commissionAmount,
            royaltyRate,
            royaltyAmount,
            processingFee,
            taxAmount,
            netPayout
        };
    }

    /**
     * Process a transaction and create revenue breakdown
     */
    async processTransaction(data: TransactionData): Promise<string> {
        const client = await this.pool.connect();
        
        try {
            await client.query('BEGIN');

            // Calculate revenue distribution
            const revenue = await this.calculateRevenue(data);

            // Create transaction record
            const transactionQuery = `
                INSERT INTO transactions (
                    transaction_id, buyer_id, content_id, amount, currency,
                    payment_method, payment_processor, processor_transaction_id,
                    status, metadata
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                RETURNING id
            `;
            
            const transactionResult = await client.query(transactionQuery, [
                this.generateTransactionId(),
                data.buyerId,
                data.contentId,
                revenue.grossAmount,
                data.currency || 'USD',
                data.paymentMethod,
                data.processor,
                data.processorTransactionId,
                'completed',
                data
            ]);

            const transactionId = transactionResult.rows[0].id;

            // Create revenue breakdown
            const breakdownQuery = `
                INSERT INTO revenue_breakdowns (
                    transaction_id, gross_amount, platform_commission_amount,
                    creator_royalty_amount, processing_fee, tax_amount, net_payout,
                    commission_rate, royalty_rate
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `;
            
            await client.query(breakdownQuery, [
                transactionId,
                revenue.grossAmount,
                revenue.commissionAmount,
                revenue.royaltyAmount,
                revenue.processingFee,
                revenue.taxAmount,
                revenue.netPayout,
                revenue.commissionRate,
                revenue.royaltyRate
            ]);

            // Update content sales metrics
            await client.query(`
                UPDATE content_items 
                SET 
                    sales_count = sales_count + 1,
                    total_revenue = total_revenue + $1
                WHERE id = $2
            `, [revenue.grossAmount, data.contentId]);

            await client.query('COMMIT');
            return transactionId;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Create payout for creator
     */
    async createPayout(creatorId: string, amount: number, method: PaymentMethod): Promise<string> {
        const client = await this.pool.connect();
        
        try {
            await client.query('BEGIN');

            // Verify creator has sufficient available balance
            const balanceQuery = `
                SELECT available_balance 
                FROM creator_profiles 
                WHERE id = $1
            `;
            
            const balanceResult = await client.query(balanceQuery, [creatorId]);
            if (balanceResult.rows.length === 0) {
                throw new Error('Creator not found');
            }

            // Get pending revenue breakdowns for this creator
            const breakdownsQuery = `
                SELECT rb.id, rb.net_payout, t.transaction_id
                FROM revenue_breakdowns rb
                JOIN transactions t ON rb.transaction_id = t.id
                JOIN content_items ci ON t.content_id = ci.id
                WHERE ci.creator_id = $1 
                AND rb.id NOT IN (
                    SELECT revenue_breakdown_id 
                    FROM payout_items 
                    WHERE revenue_breakdown_id IS NOT NULL
                )
                AND rb.net_payout > 0
                ORDER BY t.created_at ASC
                LIMIT 100
            `;
            
            const breakdownsResult = await client.query(breakdownsQuery, [creatorId]);
            
            // Calculate total available amount
            let availableAmount = 0;
            const breakdownIds: string[] = [];
            
            for (const breakdown of breakdownsResult.rows) {
                if (availableAmount + breakdown.net_payout <= amount) {
                    availableAmount += breakdown.net_payout;
                    breakdownIds.push(breakdown.id);
                } else {
                    break;
                }
            }

            if (availableAmount < amount * 0.8) { // Allow 20% tolerance
                throw new Error('Insufficient available balance');
            }

            // Create payout record
            const payoutQuery = `
                INSERT INTO payouts (
                    creator_id, total_amount, currency, payout_method,
                    net_amount, status, scheduled_for
                ) VALUES ($1, $2, $3, $4, $5, $6, $7)
                RETURNING id
            `;
            
            const payoutResult = await client.query(payoutQuery, [
                creatorId,
                amount,
                'USD',
                method,
                amount,
                'pending',
                new Date(Date.now() + 24 * 60 * 60 * 1000) // Schedule for tomorrow
            ]);

            const payoutId = payoutResult.rows[0].id;

            // Create payout items
            for (const breakdownId of breakdownIds) {
                await client.query(`
                    INSERT INTO payout_items (payout_id, revenue_breakdown_id, amount)
                    VALUES ($1, $2, $3)
                `, [payoutId, breakdownId, amount]);
            }

            await client.query('COMMIT');
            return payoutId;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Process bulk payouts for multiple creators
     */
    async processBulkPayout(schedules: PayoutSchedule[]): Promise<string> {
        const client = await this.pool.connect();
        
        try {
            await client.query('BEGIN');

            const batchName = `Bulk Payout - ${new Date().toISOString()}`;
            const totalAmount = schedules.reduce((sum, s) => sum + s.amount, 0);

            // Create batch record
            const batchQuery = `
                INSERT INTO payout_batches (
                    batch_name, total_creators, total_amount, status, scheduled_for
                ) VALUES ($1, $2, $3, $4, $5)
                RETURNING id
            `;
            
            const batchResult = await client.query(batchQuery, [
                batchName,
                schedules.length,
                totalAmount,
                'processing',
                new Date()
            ]);

            const batchId = batchResult.rows[0].id;

            // Process each payout
            for (const schedule of schedules) {
                try {
                    const payoutId = await this.createPayout(
                        schedule.creatorId,
                        schedule.amount,
                        schedule.method
                    );
                    
                    // Link to batch
                    await client.query(`
                        UPDATE payouts 
                        SET metadata = metadata || $1::jsonb 
                        WHERE id = $2
                    `, [JSON.stringify({ batch_id: batchId }), payoutId]);
                    
                } catch (error) {
                    // Log error and continue with other payouts
                    console.error(`Failed to process payout for creator ${schedule.creatorId}:`, error);
                }
            }

            // Update batch status
            await client.query(`
                UPDATE payout_batches 
                SET status = 'completed', processed_at = NOW() 
                WHERE id = $1
            `, [batchId]);

            await client.query('COMMIT');
            return batchId;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get analytics data for creator
     */
    async getCreatorAnalytics(
        creatorId: string, 
        startDate: Date, 
        endDate: Date
    ): Promise<AnalyticsData> {
        // Get revenue data
        const revenueQuery = `
            SELECT 
                COUNT(t.id) as total_transactions,
                SUM(t.amount) as total_revenue,
                AVG(t.amount) as avg_transaction_value,
                SUM(rb.platform_commission_amount) as total_commission
            FROM transactions t
            JOIN revenue_breakdowns rb ON t.id = rb.transaction_id
            JOIN content_items ci ON t.content_id = ci.id
            WHERE ci.creator_id = $1 
            AND t.created_at BETWEEN $2 AND $3
            AND t.status = 'completed'
        `;
        
        const revenueResult = await this.pool.query(revenueQuery, [creatorId, startDate, endDate]);
        const revenue = revenueResult.rows[0];

        // Get top performing content
        const topContentQuery = `
            SELECT 
                ci.id,
                ci.title,
                SUM(t.amount) as revenue,
                COUNT(t.id) as sales
            FROM content_items ci
            JOIN transactions t ON ci.id = t.content_id
            WHERE ci.creator_id = $1 
            AND t.created_at BETWEEN $2 AND $3
            AND t.status = 'completed'
            GROUP BY ci.id, ci.title
            ORDER BY revenue DESC
            LIMIT 10
        `;
        
        const topContentResult = await this.pool.query(topContentQuery, [creatorId, startDate, endDate]);

        // Get previous period data for growth calculation
        const periodDiff = endDate.getTime() - startDate.getTime();
        const prevStartDate = new Date(startDate.getTime() - periodDiff);
        const prevEndDate = new Date(endDate.getTime() - periodDiff);
        
        const prevRevenueQuery = `
            SELECT SUM(t.amount) as prev_revenue
            FROM transactions t
            JOIN content_items ci ON t.content_id = ci.id
            WHERE ci.creator_id = $1 
            AND t.created_at BETWEEN $2 AND $3
            AND t.status = 'completed'
        `;
        
        const prevRevenueResult = await this.pool.query(prevRevenueQuery, [creatorId, prevStartDate, prevEndDate]);
        const prevRevenue = parseFloat(prevRevenueResult.rows[0].prev_revenue || '0');
        const currentRevenue = parseFloat(revenue.total_revenue || '0');
        
        const growthRate = prevRevenue > 0 
            ? ((currentRevenue - prevRevenue) / prevRevenue) * 100 
            : 0;

        // Get forecast
        const forecast = await this.getRevenueForecast(creatorId, endDate, 30);

        return {
            period: 'custom',
            startDate,
            endDate,
            totalRevenue: parseFloat(revenue.total_revenue || '0'),
            totalTransactions: parseInt(revenue.total_transactions || '0'),
            averageTransactionValue: parseFloat(revenue.avg_transaction_value || '0'),
            commissionPaid: parseFloat(revenue.total_commission || '0'),
            topPerformingContent: topContentResult.rows.map(row => ({
                id: row.id,
                title: row.title,
                revenue: parseFloat(row.revenue),
                sales: parseInt(row.sales)
            })),
            growthRate,
            forecast
        };
    }

    /**
     * Generate tax report for creator
     */
    async generateTaxReport(
        creatorId: string,
        reportType: 'annual' | 'quarterly' | 'monthly',
        taxYear: number,
        taxQuarter?: number
    ): Promise<TaxReport> {
        // Calculate date range
        let startDate: Date;
        let endDate: Date;

        if (reportType === 'annual') {
            startDate = new Date(taxYear, 0, 1);
            endDate = new Date(taxYear + 1, 0, 1);
        } else if (reportType === 'quarterly' && taxQuarter) {
            const quarterStartMonth = (taxQuarter - 1) * 3;
            startDate = new Date(taxYear, quarterStartMonth, 1);
            endDate = new Date(taxYear, quarterStartMonth + 3, 1);
        } else {
            // Monthly
            startDate = new Date(taxYear, taxQuarter || 0, 1);
            endDate = new Date(taxYear, (taxQuarter || 0) + 1, 1);
        }

        // Get financial data
        const financialQuery = `
            SELECT 
                SUM(t.amount) as total_revenue,
                SUM(rb.platform_commission_amount) as total_commission,
                SUM(rb.processing_fee) as total_processing_fees,
                SUM(rb.royalty_amount) as net_revenue,
                SUM(rb.tax_amount) as tax_withholding
            FROM transactions t
            JOIN revenue_breakdowns rb ON t.id = rb.transaction_id
            JOIN content_items ci ON t.content_id = ci.id
            WHERE ci.creator_id = $1 
            AND t.created_at BETWEEN $2 AND $3
            AND t.status = 'completed'
        `;
        
        const financialResult = await this.pool.query(financialQuery, [creatorId, startDate, endDate]);
        const financial = financialResult.rows[0];

        const reportData = {
            period: { startDate, endDate },
            revenue: {
                total: parseFloat(financial.total_revenue || '0'),
                byMonth: await this.getMonthlyBreakdown(creatorId, startDate, endDate),
                byContent: await this.getContentBreakdown(creatorId, startDate, endDate)
            },
            deductions: {
                commission: parseFloat(financial.total_commission || '0'),
                processing: parseFloat(financial.total_processing_fees || '0')
            }
        };

        const report: TaxReport = {
            reportType,
            taxYear,
            taxQuarter,
            totalRevenue: parseFloat(financial.total_revenue || '0'),
            totalCommission: parseFloat(financial.total_commission || '0'),
            totalProcessingFees: parseFloat(financial.total_processing_fees || '0'),
            netRevenue: parseFloat(financial.net_revenue || '0'),
            taxWithholding: parseFloat(financial.tax_withholding || '0'),
            reportData
        };

        // Save report to database
        await this.saveTaxReport(creatorId, report);
        
        return report;
    }

    /**
     * Handle dispute resolution
     */
    async createDispute(
        transactionId: string,
        disputeType: 'refund' | 'chargeback' | 'fraud' | 'quality_issue',
        reason: string,
        openedBy: string
    ): Promise<string> {
        const client = await this.pool.connect();
        
        try {
            await client.query('BEGIN');

            // Create dispute record
            const disputeQuery = `
                INSERT INTO disputes (
                    transaction_id, dispute_type, reason, opened_by, status
                ) VALUES ($1, $2, $3, $4, $5)
                RETURNING id
            `;
            
            const disputeResult = await client.query(disputeQuery, [
                transactionId,
                disputeType,
                reason,
                openedBy,
                'open'
            ]);

            const disputeId = disputeResult.rows[0].id;

            await client.query('COMMIT');
            return disputeId;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Process refund for disputed transaction
     */
    async processRefund(disputeId: string, refundAmount: number, resolution: string): Promise<void> {
        const client = await this.pool.connect();
        
        try {
            await client.query('BEGIN');

            // Get dispute details
            const disputeQuery = `
                SELECT d.*, t.amount as transaction_amount
                FROM disputes d
                JOIN transactions t ON d.transaction_id = t.id
                WHERE d.id = $1
            `;
            
            const disputeResult = await this.pool.query(disputeQuery, [disputeId]);
            if (disputeResult.rows.length === 0) {
                throw new Error('Dispute not found');
            }

            const dispute = disputeResult.rows[0];

            // Calculate proportional refund
            const proportionalRefund = Math.min(refundAmount, dispute.transaction_amount);

            // Update transaction status
            await this.pool.query(`
                UPDATE transactions 
                SET status = 'refunded' 
                WHERE id = $1
            `, [dispute.transaction_id]);

            // Update dispute status
            await this.pool.query(`
                UPDATE disputes 
                SET status = 'resolved', 
                    resolution = $1, 
                    refund_amount = $2,
                    resolution_date = NOW()
                WHERE id = $3
            `, [resolution, proportionalRefund, disputeId]);

            await client.query('COMMIT');

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get applicable commission rate based on creator tier
     */
    private async getApplicableCommissionRate(creatorId: string): Promise<number> {
        // Get creator's total sales
        const salesQuery = `
            SELECT COALESCE(SUM(t.amount), 0) as total_sales
            FROM transactions t
            JOIN content_items ci ON t.content_id = ci.id
            WHERE ci.creator_id = $1 AND t.status = 'completed'
        `;
        
        const salesResult = await this.pool.query(salesQuery, [creatorId]);
        const totalSales = parseFloat(salesResult.rows[0].total_sales);

        // Find applicable commission tier
        const tierQuery = `
            SELECT commission_rate 
            FROM commission_tiers 
            WHERE is_active = true 
            AND (minimum_sales_threshold IS NULL OR total_sales >= minimum_sales_threshold)
            AND (maximum_sales_threshold IS NULL OR total_sales <= maximum_sales_threshold)
            ORDER BY commission_rate ASC
            LIMIT 1
        `;
        
        const tierResult = await this.pool.query(tierQuery, [totalSales]);
        
        return tierResult.rows.length > 0 
            ? parseFloat(tierResult.rows[0].commission_rate) 
            : 15.00; // Default rate
    }

    /**
     * Calculate processing fee based on payment method
     */
    private async calculateProcessingFee(amount: number, paymentMethod: string): Promise<number> {
        const feeRates: { [key: string]: number } = {
            'stripe': 0.029, // 2.9%
            'paypal': 0.034, // 3.4%
            'bank_transfer': 0.005, // 0.5%
            'crypto': 0.01 // 1%
        };

        const rate = feeRates[paymentMethod] || 0.029;
        return Math.max(amount * rate, 0.30); // Minimum $0.30
    }

    /**
     * Calculate tax amount based on country
     */
    private async calculateTaxAmount(amount: number, country: string): Promise<number> {
        // Simplified tax calculation - in reality this would integrate with tax services
        const taxRates: { [key: string]: number } = {
            'US': 0.0, // No withholding for US creators
            'GB': 0.20, // 20% for UK
            'DE': 0.19, // 19% for Germany
            'FR': 0.20, // 20% for France
            'CA': 0.15, // 15% for Canada
            'AU': 0.10  // 10% for Australia
        };

        return amount * (taxRates[country] || 0.0);
    }

    /**
     * Get revenue forecast for creator
     */
    private async getRevenueForecast(creatorId: string, baseDate: Date, days: number): Promise<{
        nextPeriod: number;
        confidence: number;
    }> {
        // Get historical data for forecasting
        const historicalQuery = `
            SELECT 
                DATE_TRUNC('day', t.created_at) as date,
                SUM(t.amount) as revenue
            FROM transactions t
            JOIN content_items ci ON t.content_id = ci.id
            WHERE ci.creator_id = $1 
            AND t.created_at BETWEEN $2 AND $3
            AND t.status = 'completed'
            GROUP BY DATE_TRUNC('day', t.created_at)
            ORDER BY date
        `;
        
        const endDate = new Date(baseDate);
        const startDate = new Date(baseDate.getTime() - 90 * 24 * 60 * 60 * 1000); // 90 days
        
        const historicalResult = await this.pool.query(historicalQuery, [creatorId, startDate, endDate]);
        
        // Simple linear regression forecast
        const data = historicalResult.rows.map((row, index) => ({
            x: index,
            y: parseFloat(row.revenue)
        }));

        if (data.length < 7) {
            return { nextPeriod: 0, confidence: 0.3 };
        }

        // Calculate trend
        const n = data.length;
        const sumX = data.reduce((sum, point) => sum + point.x, 0);
        const sumY = data.reduce((sum, point) => sum + point.y, 0);
        const sumXY = data.reduce((sum, point) => sum + point.x * point.y, 0);
        const sumXX = data.reduce((sum, point) => sum + point.x * point.x, 0);

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        // Forecast next period
        const nextPeriodValue = slope * n + intercept;
        
        // Calculate confidence based on data quality
        const variance = data.reduce((sum, point) => {
            const predicted = slope * point.x + intercept;
            return sum + Math.pow(point.y - predicted, 2);
        }, 0) / n;
        
        const confidence = Math.max(0.3, Math.min(0.95, 1 - (variance / Math.max(sumY, 1))));

        return {
            nextPeriod: Math.max(0, nextPeriodValue),
            confidence
        };
    }

    /**
     * Get monthly breakdown for tax reporting
     */
    private async getMonthlyBreakdown(creatorId: string, startDate: Date, endDate: Date): Promise<any[]> {
        const query = `
            SELECT 
                EXTRACT(YEAR FROM t.created_at) as year,
                EXTRACT(MONTH FROM t.created_at) as month,
                SUM(t.amount) as revenue,
                COUNT(t.id) as transactions
            FROM transactions t
            JOIN content_items ci ON t.content_id = ci.id
            WHERE ci.creator_id = $1 
            AND t.created_at BETWEEN $2 AND $3
            AND t.status = 'completed'
            GROUP BY EXTRACT(YEAR FROM t.created_at), EXTRACT(MONTH FROM t.created_at)
            ORDER BY year, month
        `;
        
        const result = await this.pool.query(query, [creatorId, startDate, endDate]);
        return result.rows;
    }

    /**
     * Get content breakdown for tax reporting
     */
    private async getContentBreakdown(creatorId: string, startDate: Date, endDate: Date): Promise<any[]> {
        const query = `
            SELECT 
                ci.id,
                ci.title,
                SUM(t.amount) as revenue,
                COUNT(t.id) as transactions,
                AVG(t.amount) as avg_price
            FROM content_items ci
            JOIN transactions t ON ci.id = t.content_id
            WHERE ci.creator_id = $1 
            AND t.created_at BETWEEN $2 AND $3
            AND t.status = 'completed'
            GROUP BY ci.id, ci.title
            ORDER BY revenue DESC
        `;
        
        const result = await this.pool.query(query, [creatorId, startDate, endDate]);
        return result.rows.map(row => ({
            id: row.id,
            title: row.title,
            revenue: parseFloat(row.revenue),
            transactions: parseInt(row.transactions),
            averagePrice: parseFloat(row.avg_price)
        }));
    }

    /**
     * Save tax report to database
     */
    private async saveTaxReport(creatorId: string, report: TaxReport): Promise<void> {
        const query = `
            INSERT INTO tax_reports (
                creator_id, report_type, tax_year, tax_quarter,
                total_revenue, total_commission, total_processing_fees,
                net_revenue, tax_withholding, report_data, status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `;
        
        await this.pool.query(query, [
            creatorId,
            report.reportType,
            report.taxYear,
            report.taxQuarter,
            report.totalRevenue,
            report.totalCommission,
            report.totalProcessingFees,
            report.netRevenue,
            report.taxWithholding,
            report.reportData,
            'draft'
        ]);
    }

    /**
     * Generate unique transaction ID
     */
    private generateTransactionId(): string {
        return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    }
}