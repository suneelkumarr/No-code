import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { RateLimiterFlexible } from 'rate-limiter-flexible';
import dotenv from 'dotenv';
import path from 'path';

// Import route modules
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import componentRoutes from './routes/components';
import deploymentRoutes from './routes/deployment';
import aiRoutes from './routes/ai';
import userRoutes from './routes/users';
import teamRoutes from './routes/teams';
import analyticsRoutes from './routes/analytics';
import modelMarketplaceRoutes from './routes/modelMarketplace';
import gpuClusterRoutes from './routes/gpuCluster';
import modelVersioningRoutes from './routes/modelVersioning';
import automlRoutes from './routes/automl';
import errorTrackingRoutes from './routes/errorTracking';

// Developer tools routes
import developerApiRoutes from './routes/api';
import { graphqlMiddleware } from './graphql/schema';
import { logger } from './utils/logger';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';
import { authenticateToken } from './middleware/auth';
import { auditLogger } from './middleware/auditLogger';

// Import services
import { DatabaseService } from './services/databaseService';
import { RedisService } from './services/redisService';
import { AIService } from './services/aiService';
import { DeploymentService } from './services/deploymentService';
import { CollaborationService } from './services/collaborationService';
import { MonitoringService } from './services/monitoringService';
import { ErrorTrackingService } from './services/errorTrackingService';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true
  }
});

const PORT = process.env.PORT || 8000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "wss:", "https:"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(compression());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const rateLimiter = new RateLimiterFlexible({
  keyGenerator: (req) => req.ip,
  points: 100, // Number of requests
  duration: 60, // Per 60 seconds
  blockDuration: 60, // Block for 60 seconds if too many requests
});

app.use(async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch {
    res.status(429).json({ error: 'Too many requests' });
  }
});

// Initialize services
const dbService = new DatabaseService();
const redisService = new RedisService();
const aiService = new AIService();
const deploymentService = new DeploymentService();
const collaborationService = new CollaborationService();
const monitoringService = new MonitoringService();
const errorTrackingService = new ErrorTrackingService();

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', authenticateToken, projectRoutes);
app.use('/api/components', componentRoutes);
app.use('/api/deployment', authenticateToken, deploymentRoutes);
app.use('/api/ai', authenticateToken, aiRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/teams', authenticateToken, teamRoutes);
app.use('/api/analytics', authenticateToken, analyticsRoutes);
app.use('/api/models', modelMarketplaceRoutes);
app.use('/api/model-versioning', authenticateToken, modelVersioningRoutes);
app.use('/api/gpu-cluster', authenticateToken, gpuClusterRoutes);
app.use('/api/automl', authenticateToken, automlRoutes);
app.use('/api/error-tracking', authenticateToken, errorTrackingRoutes);

// Developer tools API routes
app.use('/api/developer', developerApiRoutes);

// GraphQL API
app.use('/graphql', graphqlMiddleware);

// WebSocket for real-time collaboration
io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.id}`);
  
  // Join project room
  socket.on('join-project', async (data) => {
    const { projectId, userId } = data;
    socket.join(`project:${projectId}`);
    
    // Add user to project presence
    await collaborationService.addUserToProject(projectId, userId, socket.id);
    
    // Broadcast user joined
    socket.to(`project:${projectId}`).emit('user-joined', {
      userId,
      socketId: socket.id,
      timestamp: new Date().toISOString()
    });
  });
  
  // Handle component updates
  socket.on('component-update', async (data) => {
    const { projectId, componentId, changes } = data;
    
    // Save changes to database
    await collaborationService.updateComponent(projectId, componentId, changes);
    
    // Broadcast to other users
    socket.to(`project:${projectId}`).emit('component-updated', {
      componentId,
      changes,
      timestamp: new Date().toISOString()
    });
  });
  
  // Handle cursor movement
  socket.on('cursor-move', (data) => {
    const { projectId, userId, position } = data;
    socket.to(`project:${projectId}`).emit('cursor-moved', {
      userId,
      position,
      timestamp: new Date().toISOString()
    });
  });
  
  // Handle disconnect
  socket.on('disconnect', async () => {
    logger.info(`User disconnected: ${socket.id}`);
    await collaborationService.removeUser(socket.id);
  });
});

// Error handling middleware
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    // Initialize database connections
    await dbService.connect();
    await redisService.connect();
    
    // Initialize services
    await aiService.initialize();
    await deploymentService.initialize();
    await monitoringService.initialize();
    await errorTrackingService.initialize();
    
    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`WebSocket server ready for real-time collaboration`);
    });
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  
  server.close(() => {
    logger.info('Server closed');
    dbService.disconnect();
    redisService.disconnect();
    process.exit(0);
  });
});

startServer().catch(console.error);

export { app, io };