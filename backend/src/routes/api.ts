/**
 * Developer Tools API Routes
 * REST API routes for developer portal functionality
 */

import express from 'express';
import ApiController from '../controllers/apiController';
import { authenticateApiKey, requireDeveloperAccount } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';

const router = express.Router();
const apiController = new ApiController();

// Apply authentication middleware to all routes
router.use(authenticateApiKey);
router.use(requireDeveloperAccount);

// Developer Account Management
router.post('/accounts', apiController.createDeveloperAccount.bind(apiController));
router.get('/accounts/:developerAccountId', apiController.getDeveloperAccount.bind(apiController));

// API Key Management
router.post('/accounts/:developerAccountId/api-keys', apiController.createApiKey.bind(apiController));
router.get('/accounts/:developerAccountId/api-keys', apiController.getApiKeys.bind(apiController));
router.delete('/accounts/:developerAccountId/api-keys/:apiKeyId', apiController.revokeApiKey.bind(apiController));

// Analytics and Metrics
router.get('/accounts/:developerAccountId/analytics', apiController.getApiAnalytics.bind(apiController));
router.get('/accounts/:developerAccountId/metrics', apiController.getDeveloperMetrics.bind(apiController));
router.get('/health', apiController.getApiHealth.bind(apiController));
router.get('/metrics/realtime', apiController.getRealTimeMetrics.bind(apiController));
router.post('/accounts/:developerAccountId/reports/usage', apiController.generateUsageReport.bind(apiController));
router.get('/accounts/:developerAccountId/export', apiController.exportAnalytics.bind(apiController));

// Webhook Management
router.post('/accounts/:developerAccountId/webhooks', apiController.createWebhook.bind(apiController));
router.get('/accounts/:developerAccountId/webhooks', apiController.getWebhooks.bind(apiController));

// SDK Generation
router.post('/accounts/:developerAccountId/sdk/generate', apiController.generateSdk.bind(apiController));
router.get('/sdk/jobs/:jobId', apiController.getSdkGenerationStatus.bind(apiController));

// API Testing
router.post('/accounts/:developerAccountId/tests/suites', apiController.createTestSuite.bind(apiController));
router.post('/tests/suites/:testSuiteId/run', apiController.runTestSuite.bind(apiController));

// Documentation
router.get('/documentation', apiController.getApiDocumentation.bind(apiController));

// Logging middleware
router.post('/log', apiController.logApiAccess.bind(apiController));

export default router;
