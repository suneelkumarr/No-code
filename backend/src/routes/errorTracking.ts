/**
 * Error Tracking API Routes
 * REST API routes for error tracking and debugging functionality
 */

import express from 'express';
import { ErrorTrackingService } from '../services/errorTrackingService';
import { authenticateToken } from '../middleware/auth';
import { auditLogger } from '../middleware/auditLogger';

const router = express.Router();
const errorTrackingService = new ErrorTrackingService();

// Apply authentication middleware to all routes
router.use(authenticateToken);
router.use(auditLogger);

// Error Capture and Management
router.post('/errors/capture', async (req, res) => {
  try {
    const errorData = req.body;
    const error = await errorTrackingService.captureError(errorData);
    res.json({ success: true, data: error });
  } catch (error) {
    console.error('Error capturing error:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to capture error' 
    });
  }
});

router.get('/errors', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      severity, 
      status, 
      error_type,
      start_date,
      end_date 
    } = req.query;

    const filters = {
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      severity: severity as string,
      status: status as string,
      error_type: error_type as string,
      start_date: start_date ? new Date(start_date as string) : undefined,
      end_date: end_date ? new Date(end_date as string) : undefined
    };

    const errors = await errorTrackingService.getErrorLogs(filters);
    res.json({ success: true, data: errors });
  } catch (error) {
    console.error('Error fetching errors:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch errors' 
    });
  }
});

router.get('/errors/:errorId', async (req, res) => {
  try {
    const { errorId } = req.params;
    const error = await errorTrackingService.getErrorById(errorId);
    res.json({ success: true, data: error });
  } catch (error) {
    console.error('Error fetching error:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch error' 
    });
  }
});

router.patch('/errors/:errorId', async (req, res) => {
  try {
    const { errorId } = req.params;
    const updates = req.body;
    const error = await errorTrackingService.updateError(errorId, updates);
    res.json({ success: true, data: error });
  } catch (error) {
    console.error('Error updating error:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update error' 
    });
  }
});

router.delete('/errors/:errorId', async (req, res) => {
  try {
    const { errorId } = req.params;
    await errorTrackingService.deleteError(errorId);
    res.json({ success: true, message: 'Error deleted successfully' });
  } catch (error) {
    console.error('Error deleting error:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to delete error' 
    });
  }
});

// Stack Trace Analysis
router.post('/stack-trace/analyze', async (req, res) => {
  try {
    const { stackTrace, sourceMap } = req.body;
    const analysis = await errorTrackingService.analyzeStackTrace(stackTrace, sourceMap);
    res.json({ success: true, data: analysis });
  } catch (error) {
    console.error('Error analyzing stack trace:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to analyze stack trace' 
    });
  }
});

router.get('/stack-trace/:errorId', async (req, res) => {
  try {
    const { errorId } = req.params;
    const stackTrace = await errorTrackingService.getStackTrace(errorId);
    res.json({ success: true, data: stackTrace });
  } catch (error) {
    console.error('Error fetching stack trace:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch stack trace' 
    });
  }
});

// Performance Profiling
router.post('/performance/profile', async (req, res) => {
  try {
    const profileData = req.body;
    const profile = await errorTrackingService.profilePerformance(profileData);
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error('Error creating performance profile:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create performance profile' 
    });
  }
});

router.get('/performance/profile/:profileId', async (req, res) => {
  try {
    const { profileId } = req.params;
    const profile = await errorTrackingService.getPerformanceProfile(profileId);
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error('Error fetching performance profile:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch performance profile' 
    });
  }
});

router.get('/performance/metrics', async (req, res) => {
  try {
    const { session_id, start_date, end_date } = req.query;
    const metrics = await errorTrackingService.getPerformanceMetrics({
      session_id: session_id as string,
      start_date: start_date ? new Date(start_date as string) : undefined,
      end_date: end_date ? new Date(end_date as string) : undefined
    });
    res.json({ success: true, data: metrics });
  } catch (error) {
    console.error('Error fetching performance metrics:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch performance metrics' 
    });
  }
});

// Error Categorization
router.post('/categorize', async (req, res) => {
  try {
    const { errorMessage, stackTrace, context } = req.body;
    const category = await errorTrackingService.categorizeError(errorMessage, stackTrace, context);
    res.json({ success: true, data: category });
  } catch (error) {
    console.error('Error categorizing error:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to categorize error' 
    });
  }
});

// Pattern Recognition
router.get('/patterns', async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const patterns = await errorTrackingService.detectPatterns(parseInt(limit as string));
    res.json({ success: true, data: patterns });
  } catch (error) {
    console.error('Error detecting patterns:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to detect patterns' 
    });
  }
});

router.post('/patterns/analyze', async (req, res) => {
  try {
    const { errorIds } = req.body;
    const patterns = await errorTrackingService.analyzeErrorPatterns(errorIds);
    res.json({ success: true, data: patterns });
  } catch (error) {
    console.error('Error analyzing patterns:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to analyze patterns' 
    });
  }
});

// User Impact Analysis
router.get('/impact/:errorId', async (req, res) => {
  try {
    const { errorId } = req.params;
    const impact = await errorTrackingService.analyzeImpact(errorId);
    res.json({ success: true, data: impact });
  } catch (error) {
    console.error('Error analyzing impact:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to analyze impact' 
    });
  }
});

router.get('/impact/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const impact = await errorTrackingService.getUserImpact(userId);
    res.json({ success: true, data: impact });
  } catch (error) {
    console.error('Error fetching user impact:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch user impact' 
    });
  }
});

// Automated Resolution Suggestions
router.get('/resolution/suggestions/:errorId', async (req, res) => {
  try {
    const { errorId } = req.params;
    const suggestions = await errorTrackingService.suggestResolution(errorId);
    res.json({ success: true, data: suggestions });
  } catch (error) {
    console.error('Error getting resolution suggestions:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to get resolution suggestions' 
    });
  }
});

router.post('/resolution/apply', async (req, res) => {
  try {
    const { errorId, resolutionId } = req.body;
    const result = await errorTrackingService.applyResolution(errorId, resolutionId);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error applying resolution:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to apply resolution' 
    });
  }
});

// Debugging Sessions
router.post('/debug-session/start', async (req, res) => {
  try {
    const { errorId, breakpoints } = req.body;
    const session = await errorTrackingService.startDebuggingSession(errorId, breakpoints);
    res.json({ success: true, data: session });
  } catch (error) {
    console.error('Error starting debug session:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to start debug session' 
    });
  }
});

router.patch('/debug-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const updates = req.body;
    const session = await errorTrackingService.updateDebuggingSession(sessionId, updates);
    res.json({ success: true, data: session });
  } catch (error) {
    console.error('Error updating debug session:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update debug session' 
    });
  }
});

router.post('/debug-session/:sessionId/breakpoint', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { lineNumber } = req.body;
    const session = await errorTrackingService.addBreakpoint(sessionId, lineNumber);
    res.json({ success: true, data: session });
  } catch (error) {
    console.error('Error adding breakpoint:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to add breakpoint' 
    });
  }
});

router.post('/debug-session/:sessionId/variable', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { name, value } = req.body;
    const session = await errorTrackingService.inspectVariable(sessionId, name, value);
    res.json({ success: true, data: session });
  } catch (error) {
    console.error('Error inspecting variable:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to inspect variable' 
    });
  }
});

// Incident Management
router.post('/incidents', async (req, res) => {
  try {
    const incidentData = req.body;
    const incident = await errorTrackingService.createIncident(incidentData);
    res.json({ success: true, data: incident });
  } catch (error) {
    console.error('Error creating incident:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create incident' 
    });
  }
});

router.get('/incidents', async (req, res) => {
  try {
    const { status, priority, assigned_team } = req.query;
    const incidents = await errorTrackingService.getIncidents({
      status: status as string,
      priority: priority as string,
      assigned_team: assigned_team as string
    });
    res.json({ success: true, data: incidents });
  } catch (error) {
    console.error('Error fetching incidents:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch incidents' 
    });
  }
});

router.patch('/incidents/:incidentId', async (req, res) => {
  try {
    const { incidentId } = req.params;
    const updates = req.body;
    const incident = await errorTrackingService.updateIncident(incidentId, updates);
    res.json({ success: true, data: incident });
  } catch (error) {
    console.error('Error updating incident:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update incident' 
    });
  }
});

// Source Maps
router.post('/source-maps', async (req, res) => {
  try {
    const { minifiedUrl, sourceMapUrl, originalSource } = req.body;
    const sourceMap = await errorTrackingService.parseSourceMap(minifiedUrl, sourceMapUrl, originalSource);
    res.json({ success: true, data: sourceMap });
  } catch (error) {
    console.error('Error parsing source map:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to parse source map' 
    });
  }
});

// Analytics and Reporting
router.get('/analytics/overview', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const analytics = await errorTrackingService.getErrorAnalytics({
      start_date: start_date ? new Date(start_date as string) : undefined,
      end_date: end_date ? new Date(end_date as string) : undefined
    });
    res.json({ success: true, data: analytics });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch analytics' 
    });
  }
});

router.get('/analytics/trends', async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    const trends = await errorTrackingService.getErrorTrends(period as string);
    res.json({ success: true, data: trends });
  } catch (error) {
    console.error('Error fetching trends:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch trends' 
    });
  }
});

// Real-time error monitoring
router.get('/monitor/realtime', async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const realtime = await errorTrackingService.getRealtimeErrors(parseInt(limit as string));
    res.json({ success: true, data: realtime });
  } catch (error) {
    console.error('Error fetching realtime errors:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch realtime errors' 
    });
  }
});

// Configuration and Settings
router.get('/config', async (req, res) => {
  try {
    const config = await errorTrackingService.getConfiguration();
    res.json({ success: true, data: config });
  } catch (error) {
    console.error('Error fetching configuration:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch configuration' 
    });
  }
});

router.patch('/config', async (req, res) => {
  try {
    const updates = req.body;
    const config = await errorTrackingService.updateConfiguration(updates);
    res.json({ success: true, data: config });
  } catch (error) {
    console.error('Error updating configuration:', error);
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to update configuration' 
    });
  }
});

export default router;