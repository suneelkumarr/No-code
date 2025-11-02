import express from 'express';
import { RevenueController } from '../controllers/revenueController';

const router = express.Router();
const revenueController = new RevenueController();

// Transaction Processing Routes
router.post('/transactions', (req, res) => revenueController.processTransaction(req, res));
router.post('/transactions/calculate', (req, res) => revenueController.calculateRevenue(req, res));

// Payout Management Routes
router.post('/payouts', (req, res) => revenueController.createPayout(req, res));
router.post('/payouts/bulk', (req, res) => revenueController.processBulkPayout(req, res));

// Analytics Routes
router.get('/creators/:creatorId/analytics', (req, res) => revenueController.getCreatorAnalytics(req, res));
router.get('/creators/:creatorId/dashboard', (req, res) => revenueController.getDashboardOverview(req, res));
router.get('/platform/stats', (req, res) => revenueController.getPlatformStats(req, res));

// Tax Reporting Routes
router.get('/creators/:creatorId/tax-reports', (req, res) => revenueController.generateTaxReport(req, res));
router.post('/creators/:creatorId/tax-reports', (req, res) => revenueController.generateTaxReport(req, res));

// Dispute Management Routes
router.post('/disputes', (req, res) => revenueController.createDispute(req, res));
router.put('/disputes/:disputeId/refunds', (req, res) => revenueController.processRefund(req, res));

export default router;