import { Request, Response } from 'express';
import { RevenueService, TransactionData, PayoutSchedule } from '../services/revenueService';

export class RevenueController {
    private revenueService: RevenueService;

    constructor() {
        this.revenueService = new RevenueService();
    }

    /**
     * Process a new transaction and calculate revenue distribution
     */
    async processTransaction(req: Request, res: Response): Promise<void> {
        try {
            const transactionData: TransactionData = {
                buyerId: req.body.buyerId,
                contentId: req.body.contentId,
                amount: parseFloat(req.body.amount),
                currency: req.body.currency || 'USD',
                paymentMethod: req.body.paymentMethod,
                processor: req.body.processor,
                processorTransactionId: req.body.processorTransactionId
            };

            const transactionId = await this.revenueService.processTransaction(transactionData);

            res.status(201).json({
                success: true,
                data: {
                    transactionId,
                    message: 'Transaction processed successfully'
                }
            });
        } catch (error) {
            console.error('Error processing transaction:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to process transaction',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Get revenue calculation for a transaction
     */
    async calculateRevenue(req: Request, res: Response): Promise<void> {
        try {
            const transactionData: TransactionData = {
                buyerId: req.body.buyerId,
                contentId: req.body.contentId,
                amount: parseFloat(req.body.amount),
                currency: req.body.currency || 'USD',
                paymentMethod: req.body.paymentMethod,
                processor: req.body.processor
            };

            const revenue = await this.revenueService.calculateRevenue(transactionData);

            res.json({
                success: true,
                data: revenue
            });
        } catch (error) {
            console.error('Error calculating revenue:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to calculate revenue',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Create a new payout for a creator
     */
    async createPayout(req: Request, res: Response): Promise<void> {
        try {
            const { creatorId, amount, method } = req.body;

            if (!creatorId || !amount || !method) {
                res.status(400).json({
                    success: false,
                    error: 'Missing required fields: creatorId, amount, method'
                });
                return;
            }

            const payoutId = await this.revenueService.createPayout(creatorId, amount, method);

            res.status(201).json({
                success: true,
                data: {
                    payoutId,
                    message: 'Payout created successfully'
                }
            });
        } catch (error) {
            console.error('Error creating payout:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to create payout',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Process bulk payouts for multiple creators
     */
    async processBulkPayout(req: Request, res: Response): Promise<void> {
        try {
            const { schedules } = req.body;

            if (!schedules || !Array.isArray(schedules) || schedules.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid schedules array provided'
                });
                return;
            }

            const batchId = await this.revenueService.processBulkPayout(schedules);

            res.status(201).json({
                success: true,
                data: {
                    batchId,
                    message: 'Bulk payout processing started'
                }
            });
        } catch (error) {
            console.error('Error processing bulk payout:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to process bulk payout',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Get creator analytics data
     */
    async getCreatorAnalytics(req: Request, res: Response): Promise<void> {
        try {
            const { creatorId } = req.params;
            const { startDate, endDate } = req.query;

            if (!creatorId) {
                res.status(400).json({
                    success: false,
                    error: 'Creator ID is required'
                });
                return;
            }

            const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            const end = endDate ? new Date(endDate as string) : new Date();

            const analytics = await this.revenueService.getCreatorAnalytics(creatorId, start, end);

            res.json({
                success: true,
                data: analytics
            });
        } catch (error) {
            console.error('Error getting creator analytics:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get analytics data',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Generate tax report for creator
     */
    async generateTaxReport(req: Request, res: Response): Promise<void> {
        try {
            const { creatorId } = req.params;
            const { reportType, taxYear, taxQuarter } = req.body;

            if (!creatorId || !reportType || !taxYear) {
                res.status(400).json({
                    success: false,
                    error: 'Missing required fields: creatorId, reportType, taxYear'
                });
                return;
            }

            const report = await this.revenueService.generateTaxReport(
                creatorId,
                reportType,
                taxYear,
                taxQuarter
            );

            res.json({
                success: true,
                data: report
            });
        } catch (error) {
            console.error('Error generating tax report:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to generate tax report',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Create a new dispute
     */
    async createDispute(req: Request, res: Response): Promise<void> {
        try {
            const { transactionId, disputeType, reason, openedBy } = req.body;

            if (!transactionId || !disputeType || !reason || !openedBy) {
                res.status(400).json({
                    success: false,
                    error: 'Missing required fields: transactionId, disputeType, reason, openedBy'
                });
                return;
            }

            const disputeId = await this.revenueService.createDispute(
                transactionId,
                disputeType,
                reason,
                openedBy
            );

            res.status(201).json({
                success: true,
                data: {
                    disputeId,
                    message: 'Dispute created successfully'
                }
            });
        } catch (error) {
            console.error('Error creating dispute:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to create dispute',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Process refund for disputed transaction
     */
    async processRefund(req: Request, res: Response): Promise<void> {
        try {
            const { disputeId } = req.params;
            const { refundAmount, resolution } = req.body;

            if (!refundAmount || !resolution) {
                res.status(400).json({
                    success: false,
                    error: 'Missing required fields: refundAmount, resolution'
                });
                return;
            }

            await this.revenueService.processRefund(disputeId, refundAmount, resolution);

            res.json({
                success: true,
                data: {
                    message: 'Refund processed successfully'
                }
            });
        } catch (error) {
            console.error('Error processing refund:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to process refund',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Get revenue dashboard overview
     */
    async getDashboardOverview(req: Request, res: Response): Promise<void> {
        try {
            const { creatorId } = req.params;
            const { timeframe = '30d' } = req.query;

            if (!creatorId) {
                res.status(400).json({
                    success: false,
                    error: 'Creator ID is required'
                });
                return;
            }

            // Calculate date range based on timeframe
            const endDate = new Date();
            const startDate = new Date();
            
            switch (timeframe) {
                case '7d':
                    startDate.setDate(endDate.getDate() - 7);
                    break;
                case '30d':
                    startDate.setDate(endDate.getDate() - 30);
                    break;
                case '90d':
                    startDate.setDate(endDate.getDate() - 90);
                    break;
                case '1y':
                    startDate.setFullYear(endDate.getFullYear() - 1);
                    break;
                default:
                    startDate.setDate(endDate.getDate() - 30);
            }

            const analytics = await this.revenueService.getCreatorAnalytics(creatorId, startDate, endDate);

            res.json({
                success: true,
                data: {
                    analytics,
                    timeframe,
                    period: {
                        startDate: startDate.toISOString(),
                        endDate: endDate.toISOString()
                    }
                }
            });
        } catch (error) {
            console.error('Error getting dashboard overview:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get dashboard overview',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * Get platform-wide revenue statistics
     */
    async getPlatformStats(req: Request, res: Response): Promise<void> {
        try {
            // This would typically aggregate data across all creators
            // For now, return mock data structure
            const stats = {
                totalRevenue: 1250000,
                totalTransactions: 15420,
                activeCreators: 1247,
                averageRevenuePerCreator: 1247.50,
                growthRate: 15.3,
                topCategories: [
                    { name: 'AI Models', revenue: 450000, percentage: 36 },
                    { name: 'Analytics', revenue: 320000, percentage: 25.6 },
                    { name: 'Computer Vision', revenue: 280000, percentage: 22.4 },
                    { name: 'NLP', revenue: 200000, percentage: 16 }
                ]
            };

            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            console.error('Error getting platform stats:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to get platform statistics',
                details: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
}