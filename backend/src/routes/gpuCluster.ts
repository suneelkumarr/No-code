import express from 'express';
import { GPUClusterService } from '../services/gpuClusterService';
import { logger } from '../utils/logger';
import Joi from 'joi';

const router = express.Router();

// Validation schemas
const jobSubmissionSchema = Joi.object({
  name: Joi.string().required(),
  userId: Joi.string().required(),
  projectId: Joi.string().required(),
  priority: Joi.number().integer().min(1).max(4).default(2),
  resources: Joi.object({
    gpus: Joi.number().integer().min(1).required(),
    gpuMemory: Joi.number().integer().min(1).required(),
    cpuCores: Joi.number().integer().min(1).required(),
    ram: Joi.number().integer().min(1).required(),
    gpuType: Joi.string().valid('any', 'V100', 'A100', 'RTX3090', 'RTX4090', 'H100').default('any'),
    network: Joi.string().valid('standard', 'high_bandwidth').default('standard'),
    specialFeatures: Joi.array().items(Joi.string()).default([])
  }).required(),
  dockerImage: Joi.string().required(),
  command: Joi.string().required(),
  estimatedDuration: Joi.number().integer().min(60).default(3600)
});

const scalingRuleSchema = Joi.object({
  name: Joi.string().required(),
  enabled: Joi.boolean().default(true),
  trigger: Joi.string().valid('queue_length', 'utilization', 'time').required(),
  threshold: Joi.number().min(0).required(),
  action: Joi.string().valid('scale_up', 'scale_down').required(),
  maxNodes: Joi.number().integer().min(1).required(),
  minNodes: Joi.number().integer().min(1).required()
});

// Initialize GPU cluster service (in a real app, this would be injected)
let gpuClusterService: GPUClusterService;

// Initialize the service
const initializeCluster = async () => {
  try {
    const clusterConfig = {
      clusterId: 'gpu-cluster-1',
      name: 'Main GPU Cluster',
      provider: 'kubernetes' as const,
      region: 'us-west-2',
      gpuTypes: ['V100', 'A100', 'RTX4090', 'H100'],
      minNodes: 2,
      maxNodes: 20,
      autoScaling: true,
      maxGPUsPerNode: 8,
      queueMaxSize: 100,
      faultToleranceEnabled: true
    };

    gpuClusterService = new GPUClusterService(clusterConfig);
    logger.info('GPU cluster service initialized');
  } catch (error) {
    logger.error('Failed to initialize GPU cluster service:', error);
  }
};

// Initialize on module load
initializeCluster();

// ==================== Job Management Routes ====================

/**
 * Submit a new training job to the cluster
 */
router.post('/jobs', async (req, res) => {
  try {
    const { error, value } = jobSubmissionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    const result = await gpuClusterService.submitJob(value);
    
    if (result.success) {
      res.status(201).json({
        success: true,
        data: {
          jobId: result.jobId,
          message: 'Job submitted successfully'
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Job submission failed:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get job status by ID
 */
router.get('/jobs/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    const result = await gpuClusterService.getJobStatus(jobId);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.job
      });
    } else {
      res.status(404).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Failed to get job status:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get job logs
 */
router.get('/jobs/:jobId/logs', async (req, res) => {
  try {
    const { jobId } = req.params;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const result = await gpuClusterService.getJobLogs(jobId, limit);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.logs
      });
    } else {
      res.status(404).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Failed to get job logs:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Cancel a job
 */
router.post('/jobs/:jobId/cancel', async (req, res) => {
  try {
    const { jobId } = req.params;
    const result = await gpuClusterService.cancelJob(jobId);
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Job cancelled successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Failed to cancel job:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get job history
 */
router.get('/jobs/history', async (req, res) => {
  try {
    const { userId, projectId, limit } = req.query;
    const history = await gpuClusterService.getJobHistory(
      userId as string,
      projectId as string,
      parseInt(limit as string) || 50
    );
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    logger.error('Failed to get job history:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get all jobs with filtering and pagination
 */
router.get('/jobs', async (req, res) => {
  try {
    const { status, userId, projectId, page = 1, limit = 20 } = req.query;
    
    // Get all jobs (in a real implementation, this would be paginated)
    const allJobs = await gpuClusterService.getJobHistory();
    
    // Apply filters
    let filteredJobs = allJobs;
    
    if (status) {
      filteredJobs = filteredJobs.filter(job => job.status === status);
    }
    
    if (userId) {
      filteredJobs = filteredJobs.filter(job => job.userId === userId);
    }
    
    if (projectId) {
      filteredJobs = filteredJobs.filter(job => job.projectId === projectId);
    }
    
    // Simple pagination
    const startIndex = (parseInt(page as string) - 1) * parseInt(limit as string);
    const endIndex = startIndex + parseInt(limit as string);
    const paginatedJobs = filteredJobs.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: {
        jobs: paginatedJobs,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: filteredJobs.length,
          totalPages: Math.ceil(filteredJobs.length / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    logger.error('Failed to get jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// ==================== Node Management Routes ====================

/**
 * Get all cluster nodes
 */
router.get('/nodes', async (req, res) => {
  try {
    const nodes = await gpuClusterService.getAllNodes();
    
    res.json({
      success: true,
      data: nodes
    });
  } catch (error) {
    logger.error('Failed to get nodes:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get specific node status
 */
router.get('/nodes/:nodeId', async (req, res) => {
  try {
    const { nodeId } = req.params;
    const result = await gpuClusterService.getNodeStatus(nodeId);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.node
      });
    } else {
      res.status(404).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Failed to get node status:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// ==================== Cluster Metrics Routes ====================

/**
 * Get cluster metrics
 */
router.get('/metrics', async (req, res) => {
  try {
    const metrics = await gpuClusterService.getClusterMetrics();
    
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    logger.error('Failed to get cluster metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get cluster capacity information
 */
router.get('/capacity', async (req, res) => {
  try {
    const capacity = await gpuClusterService.getClusterCapacity();
    
    res.json({
      success: true,
      data: capacity
    });
  } catch (error) {
    logger.error('Failed to get cluster capacity:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get available GPU types
 */
router.get('/gpu-types', async (req, res) => {
  try {
    const gpuTypes = await gpuClusterService.getAvailableGPUTypes();
    
    res.json({
      success: true,
      data: gpuTypes
    });
  } catch (error) {
    logger.error('Failed to get GPU types:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// ==================== Auto Scaling Routes ====================

/**
 * Get all scaling rules
 */
router.get('/scaling/rules', async (req, res) => {
  try {
    const rules = await gpuClusterService.getScalingRules();
    
    res.json({
      success: true,
      data: rules
    });
  } catch (error) {
    logger.error('Failed to get scaling rules:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Add a new scaling rule
 */
router.post('/scaling/rules', async (req, res) => {
  try {
    const { error, value } = scalingRuleSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    const result = await gpuClusterService.addScalingRule(value);
    
    if (result.success) {
      res.status(201).json({
        success: true,
        data: {
          ruleId: result.ruleId,
          message: 'Scaling rule added successfully'
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Failed to add scaling rule:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Update a scaling rule
 */
router.put('/scaling/rules/:ruleId', async (req, res) => {
  try {
    const { ruleId } = req.params;
    const updates = req.body;
    
    const result = await gpuClusterService.updateScalingRule(ruleId, updates);
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Scaling rule updated successfully'
      });
    } else {
      res.status(404).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Failed to update scaling rule:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Delete a scaling rule
 */
router.delete('/scaling/rules/:ruleId', async (req, res) => {
  try {
    const { ruleId } = req.params;
    const result = await gpuClusterService.deleteScalingRule(ruleId);
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Scaling rule deleted successfully'
      });
    } else {
      res.status(404).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Failed to delete scaling rule:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// ==================== WebSocket Support for Real-time Updates ====================

/**
 * Set up WebSocket connection for real-time updates
 */
router.get('/ws', (req, res) => {
  // This would typically be handled by a separate WebSocket server
  // For now, we'll return a simple response
  res.json({
    success: true,
    message: 'WebSocket endpoint available',
    wsUrl: req.protocol === 'https' ? 'wss://' : 'ws://' + req.get('host') + '/ws/gpu-cluster'
  });
});

// ==================== Health Check Routes ====================

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'gpu-cluster-service'
  });
});

/**
 * Detailed health check with cluster status
 */
router.get('/health/detailed', async (req, res) => {
  try {
    const metrics = await gpuClusterService.getClusterMetrics();
    const nodes = await gpuClusterService.getAllNodes();
    const healthyNodes = nodes.filter(node => node.status === 'healthy').length;
    
    const isHealthy = metrics.activeNodes > 0 && (healthyNodes / nodes.length) > 0.5;
    
    res.json({
      success: isHealthy,
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      details: {
        clusterMetrics: metrics,
        nodeCount: nodes.length,
        healthyNodes,
        uptime: process.uptime()
      }
    });
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed'
    });
  }
});

// ==================== Utility Routes ====================

/**
 * Get cluster configuration
 */
router.get('/config', (req, res) => {
  // In a real implementation, this would return actual cluster config
  res.json({
    success: true,
    data: {
      clusterId: 'gpu-cluster-1',
      provider: 'kubernetes',
      region: 'us-west-2',
      autoScaling: true,
      minNodes: 2,
      maxNodes: 20,
      supportedGPUTypes: ['V100', 'A100', 'RTX4090', 'H100']
    }
  });
});

/**
 * Export cluster data (for backup/analysis)
 */
router.get('/export', async (req, res) => {
  try {
    const { format = 'json', includeLogs = 'false' } = req.query;
    
    const exportData = {
      metadata: {
        exportedAt: new Date().toISOString(),
        format,
        version: '1.0'
      },
      clusterMetrics: await gpuClusterService.getClusterMetrics(),
      nodes: await gpuClusterService.getAllNodes(),
      jobs: includeLogs === 'true' ? await gpuClusterService.getJobHistory() : [],
      scalingRules: await gpuClusterService.getScalingRules()
    };
    
    if (format === 'json') {
      res.json({
        success: true,
        data: exportData
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Unsupported export format'
      });
    }
  } catch (error) {
    logger.error('Failed to export cluster data:', error);
    res.status(500).json({
      success: false,
      error: 'Export failed'
    });
  }
});

export default router;