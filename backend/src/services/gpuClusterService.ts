import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

interface GPUClusterConfig {
  clusterId: string;
  name: string;
  provider: 'kubernetes' | 'slurm';
  region: string;
  gpuTypes: string[];
  minNodes: number;
  maxNodes: number;
  autoScaling: boolean;
  maxGPUsPerNode: number;
  queueMaxSize: number;
  faultToleranceEnabled: boolean;
}

interface GPUJob {
  id: string;
  name: string;
  userId: string;
  projectId: string;
  status: 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  priority: number;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  estimatedDuration?: number;
  actualDuration?: number;
  resources: GPUResourceRequirements;
  dockerImage: string;
  command: string;
  nodeIds?: string[];
  gpuAllocation?: GPUAllocation[];
  logs: JobLog[];
  checkpoints?: CheckpointInfo[];
  retryCount: number;
  maxRetries: number;
}

interface GPUResourceRequirements {
  gpus: number;
  gpuMemory: number; // in GB
  cpuCores: number;
  ram: number; // in GB
  storage: number; // in GB
  gpuType: 'any' | 'V100' | 'A100' | 'RTX3090' | 'RTX4090' | 'H100';
  network: 'standard' | 'high_bandwidth';
  specialFeatures?: string[];
}

interface GPUAllocation {
  nodeId: string;
  gpuIds: number[];
  allocatedAt: Date;
  estimatedCompletionAt?: Date;
}

interface GPUNode {
  id: string;
  name: string;
  ip: string;
  gpuType: string;
  gpuCount: number;
  totalMemory: number;
  availableMemory: number;
  cpuCores: number;
  totalRam: number;
  availableRam: number;
  status: 'healthy' | 'warning' | 'error' | 'offline';
  utilization: GPUUtilization;
  jobs: string[];
  lastHeartbeat: Date;
  capabilities: string[];
  networkBandwidth: number; // in Gbps
}

interface GPUUtilization {
  gpuUsage: number; // percentage
  memoryUsage: number; // percentage
  temperature: number; // celsius
  powerConsumption: number; // watts
  throughput: number; // TFLOPS
  activeProcesses: GPUProcess[];
}

interface GPUProcess {
  pid: number;
  name: string;
  gpuId: number;
  memoryUsed: number;
  command: string;
  userId: string;
  jobId?: string;
}

interface JobLog {
  timestamp: Date;
  level: 'info' | 'warning' | 'error' | 'debug';
  message: string;
  nodeId?: string;
}

interface CheckpointInfo {
  step: number;
  timestamp: Date;
  filePath: string;
  size: number;
  metrics: Record<string, any>;
}

interface ClusterMetrics {
  totalNodes: number;
  activeNodes: number;
  totalGPUs: number;
  availableGPUs: number;
  utilizationPercent: number;
  queueLength: number;
  completedJobs: number;
  failedJobs: number;
  averageWaitTime: number; // in minutes
  averageExecutionTime: number; // in minutes
  costPerHour: number;
}

interface ScalingRule {
  id: string;
  name: string;
  enabled: boolean;
  trigger: 'queue_length' | 'utilization' | 'time';
  threshold: number;
  action: 'scale_up' | 'scale_down';
  maxNodes: number;
  minNodes: number;
}

export class GPUClusterService {
  private config: GPUClusterConfig;
  private nodes: Map<string, GPUNode> = new Map();
  private jobs: Map<string, GPUJob> = new Map();
  private jobQueue: string[] = []; // job IDs
  private jobPriorities: Map<string, number> = new Map();
  private runningJobs: Map<string, string[]> = new Map(); // nodeId -> jobIds
  private scalingRules: Map<string, ScalingRule> = new Map();
  private monitoringInterval?: NodeJS.Timeout;
  private cleanupInterval?: NodeJS.Timeout;

  constructor(config: GPUClusterConfig) {
    this.config = config;
    this.initializeCluster();
  }

  private async initializeCluster() {
    logger.info('Initializing GPU cluster service', { clusterId: this.config.clusterId });
    
    // Initialize cluster based on provider
    switch (this.config.provider) {
      case 'kubernetes':
        await this.initializeKubernetesCluster();
        break;
      case 'slurm':
        await this.initializeSlurmCluster();
        break;
    }

    // Start monitoring
    this.startMonitoring();
    
    // Start cleanup tasks
    this.startCleanupTasks();

    // Initialize scaling rules
    this.initializeScalingRules();

    logger.info('GPU cluster service initialized successfully');
  }

  private async initializeKubernetesCluster() {
    // Initialize Kubernetes client and cluster configuration
    // This would connect to actual Kubernetes API
    logger.info('Initializing Kubernetes cluster');
    
    // Simulate node discovery (in real implementation, would query K8s API)
    await this.discoverNodes();
  }

  private async initializeSlurmCluster() {
    // Initialize Slurm cluster configuration
    logger.info('Initializing Slurm cluster');
    
    // Simulate node discovery (in real implementation, would query Slurm API)
    await this.discoverNodes();
  }

  private async discoverNodes() {
    // In a real implementation, this would query the cluster manager API
    // For now, simulate discovering some nodes
    const mockNodes = this.generateMockNodes();
    
    for (const node of mockNodes) {
      this.nodes.set(node.id, node);
    }
    
    logger.info(`Discovered ${mockNodes.length} GPU nodes`);
  }

  private generateMockNodes(): GPUNode[] {
    const nodes: GPUNode[] = [];
    const gpuTypes = this.config.gpuTypes.length > 0 ? this.config.gpuTypes : ['V100', 'A100', 'RTX4090'];
    
    for (let i = 0; i < this.config.minNodes; i++) {
      const gpuType = gpuTypes[Math.floor(Math.random() * gpuTypes.length)];
      const node: GPUNode = {
        id: `node-${i + 1}`,
        name: `gpu-node-${i + 1}`,
        ip: `10.0.1.${i + 100}`,
        gpuType,
        gpuCount: this.getGPUsForType(gpuType),
        totalMemory: this.getMemoryForType(gpuType),
        availableMemory: this.getMemoryForType(gpuType),
        cpuCores: 32,
        totalRam: 256,
        availableRam: 256,
        status: 'healthy',
        utilization: {
          gpuUsage: Math.random() * 80,
          memoryUsage: Math.random() * 60,
          temperature: 60 + Math.random() * 20,
          powerConsumption: 200 + Math.random() * 100,
          throughput: this.getTFLOPsForType(gpuType),
          activeProcesses: []
        },
        jobs: [],
        lastHeartbeat: new Date(),
        capabilities: [gpuType, 'pytorch', 'tensorflow'],
        networkBandwidth: 25
      };
      nodes.push(node);
    }
    
    return nodes;
  }

  private getGPUsForType(gpuType: string): number {
    const gpuCounts: Record<string, number> = {
      'V100': 4,
      'A100': 8,
      'RTX3090': 4,
      'RTX4090': 4,
      'H100': 8
    };
    return gpuCounts[gpuType] || 4;
  }

  private getMemoryForType(gpuType: string): number {
    const memory: Record<string, number> = {
      'V100': 32, // 32GB per GPU
      'A100': 40, // 40GB per GPU
      'RTX3090': 24, // 24GB per GPU
      'RTX4090': 24, // 24GB per GPU
      'H100': 80 // 80GB per GPU
    };
    return memory[gpuType] || 32;
  }

  private getTFLOPsForType(gpuType: string): number {
    const tflops: Record<string, number> = {
      'V100': 15.7,
      'A100': 19.5,
      'RTX3090': 35.6,
      'RTX4090': 83.0,
      'H100': 267.0
    };
    return tflops[gpuType] || 15.7;
  }

  async submitJob(jobRequest: Omit<GPUJob, 'id' | 'status' | 'createdAt' | 'logs' | 'retryCount'>): Promise<{ success: boolean; jobId?: string; error?: string }> {
    try {
      const jobId = uuidv4();
      const job: GPUJob = {
        id: jobId,
        ...jobRequest,
        status: 'pending',
        createdAt: new Date(),
        logs: [{
          timestamp: new Date(),
          level: 'info',
          message: 'Job submitted successfully'
        }],
        retryCount: 0
      };

      // Validate resource requirements
      const validation = await this.validateJobRequirements(job.resources);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      this.jobs.set(jobId, job);
      this.jobQueue.push(jobId);
      this.jobPriorities.set(jobId, job.priority);

      // Sort queue by priority
      this.sortJobQueue();

      logger.info('Job submitted', { jobId, userId: job.userId, gpuCount: job.resources.gpus });
      
      // Try to schedule immediately
      await this.scheduleJobs();

      return { success: true, jobId };
    } catch (error) {
      logger.error('Job submission failed', error);
      return { success: false, error: error.message };
    }
  }

  private async validateJobRequirements(resources: GPUResourceRequirements): Promise<{ valid: boolean; error?: string }> {
    // Check if required GPU type is available
    const availableTypes = new Set<string>();
    for (const node of this.nodes.values()) {
      if (node.status === 'healthy') {
        availableTypes.add(node.gpuType);
      }
    }

    if (resources.gpuType !== 'any' && !availableTypes.has(resources.gpuType)) {
      return { valid: false, error: `GPU type ${resources.gpuType} not available` };
    }

    // Check if cluster can satisfy resource requirements
    const clusterCapacity = await this.getClusterCapacity();
    if (resources.gpus > clusterCapacity.availableGPUs) {
      return { valid: false, error: 'Insufficient GPU capacity in cluster' };
    }

    return { valid: true };
  }

  private sortJobQueue() {
    this.jobQueue.sort((a, b) => {
      const jobA = this.jobs.get(a);
      const jobB = this.jobs.get(b);
      if (!jobA || !jobB) return 0;
      
      // Higher priority number = higher priority
      return jobB.priority - jobA.priority;
    });
  }

  private async scheduleJobs() {
    const scheduledJobs: string[] = [];

    for (const jobId of this.jobQueue) {
      const job = this.jobs.get(jobId);
      if (!job || job.status !== 'pending') continue;

      const allocation = await this.allocateResources(job);
      if (allocation) {
        job.status = 'running';
        job.nodeIds = allocation.nodeIds;
        job.gpuAllocation = allocation.gpuAllocations;
        job.startedAt = new Date();
        job.estimatedCompletionAt = new Date(Date.now() + (job.estimatedDuration || 3600) * 1000);

        // Update node status
        for (const allocation of allocation.gpuAllocations) {
          const node = this.nodes.get(allocation.nodeId);
          if (node) {
            node.jobs.push(jobId);
            node.status = 'running' as any;
          }
        }

        this.runningJobs.set(allocation.nodeIds[0], [jobId]);
        scheduledJobs.push(jobId);

        // Start job execution
        this.startJobExecution(job);
      }
    }

    // Remove scheduled jobs from queue
    for (const jobId of scheduledJobs) {
      const index = this.jobQueue.indexOf(jobId);
      if (index > -1) {
        this.jobQueue.splice(index, 1);
      }
    }

    logger.info(`Scheduled ${scheduledJobs.length} jobs`);
  }

  private async allocateResources(job: GPUJob): Promise<{ nodeIds: string[]; gpuAllocations: GPUAllocation[] } | null> {
    const availableNodes = Array.from(this.nodes.values())
      .filter(node => node.status === 'healthy' && this.canNodeHandleJob(node, job))
      .sort((a, b) => this.calculateNodeScore(b) - this.calculateNodeScore(a)); // Sort by best score

    if (availableNodes.length === 0) {
      return null;
    }

    const allocations: GPUAllocation[] = [];
    let remainingGPUs = job.resources.gpus;
    const selectedNodes: string[] = [];

    for (const node of availableNodes) {
      if (remainingGPUs <= 0) break;

      const gpusOnNode = Math.min(node.gpuCount, remainingGPUs, this.config.maxGPUsPerNode);
      
      allocations.push({
        nodeId: node.id,
        gpuIds: Array.from({ length: gpusOnNode }, (_, i) => i),
        allocatedAt: new Date()
      });

      selectedNodes.push(node.id);
      remainingGPUs -= gpusOnNode;
    }

    if (remainingGPUs > 0) {
      // Not enough resources available
      return null;
    }

    return {
      nodeIds: selectedNodes,
      gpuAllocations: allocations
    };
  }

  private canNodeHandleJob(node: GPUNode, job: GPUJob): boolean {
    // Check GPU type compatibility
    if (job.resources.gpuType !== 'any' && node.gpuType !== job.resources.gpuType) {
      return false;
    }

    // Check available resources
    return node.gpuCount >= job.resources.gpus && 
           node.availableMemory >= job.resources.gpuMemory * 1024 &&
           node.availableRam >= job.resources.ram;
  }

  private calculateNodeScore(node: GPUNode): number {
    // Calculate node score based on utilization, capacity, and other factors
    const utilizationScore = (100 - node.utilization.gpuUsage) / 100;
    const memoryScore = node.availableMemory / node.totalMemory;
    const healthScore = node.status === 'healthy' ? 1 : 0.5;
    
    return utilizationScore * 0.4 + memoryScore * 0.4 + healthScore * 0.2;
  }

  private async startJobExecution(job: GPUJob) {
    // In a real implementation, this would submit the job to Kubernetes/Slurm
    // and monitor its execution
    
    logger.info('Starting job execution', { jobId: job.id, nodes: job.nodeIds });

    // Simulate job execution
    this.simulateJobExecution(job);
  }

  private async simulateJobExecution(job: GPUJob) {
    const executionTime = (job.estimatedDuration || 3600) * 1000; // Convert to milliseconds
    const startTime = Date.now();

    // Simulate periodic progress updates
    const updateInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / executionTime, 1);

      // Update job logs
      job.logs.push({
        timestamp: new Date(),
        level: 'info',
        message: `Job progress: ${(progress * 100).toFixed(1)}%`
      });

      // Check if job should complete
      if (progress >= 1) {
        this.completeJob(job.id, true);
        clearInterval(updateInterval);
      }
    }, 30000); // Update every 30 seconds

    // Store interval for cleanup
    (job as any).updateInterval = updateInterval;
  }

  private completeJob(jobId: string, success: boolean) {
    const job = this.jobs.get(jobId);
    if (!job) return;

    job.status = success ? 'completed' : 'failed';
    job.completedAt = new Date();
    job.actualDuration = job.completedAt.getTime() - job.startedAt!.getTime();

    // Update job logs
    job.logs.push({
      timestamp: new Date(),
      level: success ? 'info' : 'error',
      message: `Job ${success ? 'completed' : 'failed'} successfully`
    });

    // Release resources
    this.releaseJobResources(job);

    // Clean up job data
    if ((job as any).updateInterval) {
      clearInterval((job as any).updateInterval);
    }

    logger.info(`Job ${success ? 'completed' : 'failed'}`, { jobId, duration: job.actualDuration });
  }

  private releaseJobResources(job: GPUJob) {
    if (!job.nodeIds || !job.gpuAllocation) return;

    for (const allocation of job.gpuAllocation) {
      const node = this.nodes.get(allocation.nodeId);
      if (node) {
        // Remove job from node
        const jobIndex = node.jobs.indexOf(job.id);
        if (jobIndex > -1) {
          node.jobs.splice(jobIndex, 1);
        }

        // Update node utilization (simplified)
        node.utilization.gpuUsage = Math.max(0, node.utilization.gpuUsage - (job.resources.gpus / node.gpuCount) * 100);
        node.utilization.memoryUsage = Math.max(0, node.utilization.memoryUsage - (job.resources.gpuMemory / node.totalMemory) * 100);
        node.availableMemory += job.resources.gpuMemory * 1024;
        node.availableRam += job.resources.ram;

        // Update node status if no more jobs
        if (node.jobs.length === 0) {
          node.status = 'healthy';
          this.runningJobs.delete(node.id);
        }
      }
    }
  }

  async cancelJob(jobId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const job = this.jobs.get(jobId);
      if (!job) {
        return { success: false, error: 'Job not found' };
      }

      if (job.status === 'completed' || job.status === 'failed') {
        return { success: false, error: 'Job already finished' };
      }

      job.status = 'cancelled';
      job.completedAt = new Date();
      
      // Release resources
      this.releaseJobResources(job);

      // Remove from queue if still pending
      const queueIndex = this.jobQueue.indexOf(jobId);
      if (queueIndex > -1) {
        this.jobQueue.splice(queueIndex, 1);
      }

      logger.info('Job cancelled', { jobId });
      return { success: true };

    } catch (error) {
      logger.error('Job cancellation failed', error);
      return { success: false, error: error.message };
    }
  }

  async getJobStatus(jobId: string): Promise<{ success: boolean; job?: GPUJob; error?: string }> {
    const job = this.jobs.get(jobId);
    if (!job) {
      return { success: false, error: 'Job not found' };
    }

    return { success: true, job };
  }

  async getJobLogs(jobId: string, limit: number = 100): Promise<{ success: boolean; logs?: JobLog[]; error?: string }> {
    const job = this.jobs.get(jobId);
    if (!job) {
      return { success: false, error: 'Job not found' };
    }

    const logs = job.logs.slice(-limit);
    return { success: true, logs };
  }

  async getClusterMetrics(): Promise<ClusterMetrics> {
    const activeNodes = Array.from(this.nodes.values()).filter(node => node.status === 'healthy');
    const totalGPUs = activeNodes.reduce((sum, node) => sum + node.gpuCount, 0);
    const availableGPUs = activeNodes.reduce((sum, node) => {
      return sum + (node.gpuCount - node.jobs.length);
    }, 0);

    const utilizationPercent = activeNodes.length > 0 
      ? activeNodes.reduce((sum, node) => sum + node.utilization.gpuUsage, 0) / activeNodes.length 
      : 0;

    const completedJobs = Array.from(this.jobs.values()).filter(job => job.status === 'completed').length;
    const failedJobs = Array.from(this.jobs.values()).filter(job => job.status === 'failed').length;

    // Calculate average wait and execution times
    const finishedJobs = Array.from(this.jobs.values()).filter(job => job.completedAt);
    const averageWaitTime = finishedJobs.length > 0 
      ? finishedJobs.reduce((sum, job) => sum + (job.startedAt!.getTime() - job.createdAt.getTime()), 0) / finishedJobs.length / 60000
      : 0;
    const averageExecutionTime = finishedJobs.length > 0
      ? finishedJobs.reduce((sum, job) => sum + job.actualDuration!, 0) / finishedJobs.length / 60000
      : 0;

    return {
      totalNodes: this.nodes.size,
      activeNodes: activeNodes.length,
      totalGPUs,
      availableGPUs,
      utilizationPercent,
      queueLength: this.jobQueue.length,
      completedJobs,
      failedJobs,
      averageWaitTime,
      averageExecutionTime,
      costPerHour: this.calculateClusterCost()
    };
  }

  private calculateClusterCost(): number {
    // Simplified cost calculation based on active nodes and GPU types
    const gpuCostsPerHour: Record<string, number> = {
      'V100': 3.0,
      'A100': 4.5,
      'RTX3090': 2.0,
      'RTX4090': 2.5,
      'H100': 8.0
    };

    let totalCost = 0;
    for (const node of this.nodes.values()) {
      if (node.status === 'healthy') {
        const costPerGpu = gpuCostsPerHour[node.gpuType] || 3.0;
        totalCost += costPerGpu * node.gpuCount;
      }
    }

    return totalCost;
  }

  async getNodeStatus(nodeId: string): Promise<{ success: boolean; node?: GPUNode; error?: string }> {
    const node = this.nodes.get(nodeId);
    if (!node) {
      return { success: false, error: 'Node not found' };
    }

    // Update node status
    await this.updateNodeStatus(node);
    
    return { success: true, node };
  }

  async getAllNodes(): Promise<GPUNode[]> {
    const nodes = Array.from(this.nodes.values());
    
    // Update status for all nodes
    await Promise.all(nodes.map(node => this.updateNodeStatus(node)));
    
    return nodes;
  }

  private async updateNodeStatus(node: GPUNode) {
    // In a real implementation, this would query the actual node status
    // For now, simulate status updates
    
    // Check if node is offline (no heartbeat for too long)
    const timeSinceHeartbeat = Date.now() - node.lastHeartbeat.getTime();
    if (timeSinceHeartbeat > 300000) { // 5 minutes
      node.status = 'offline';
      return;
    }

    // Simulate utilization updates
    if (node.jobs.length === 0) {
      // Node is idle
      node.utilization.gpuUsage = Math.max(0, node.utilization.gpuUsage - 2);
      node.utilization.memoryUsage = Math.max(0, node.utilization.memoryUsage - 1);
      node.availableMemory = Math.min(node.totalMemory, node.availableMemory + 1024);
      node.availableRam = Math.min(node.totalRam, node.availableRam + 2);
    } else {
      // Node is running jobs
      node.utilization.gpuUsage = Math.min(100, node.utilization.gpuUsage + Math.random() * 10);
      node.utilization.memoryUsage = Math.min(100, node.utilization.memoryUsage + Math.random() * 5);
    }
  }

  private startMonitoring() {
    this.monitoringInterval = setInterval(async () => {
      try {
        // Update all node statuses
        await this.updateAllNodeStatuses();
        
        // Check scaling rules
        await this.checkScalingRules();
        
        // Update metrics
        await this.updateMetrics();
        
      } catch (error) {
        logger.error('Monitoring cycle failed', error);
      }
    }, 30000); // Monitor every 30 seconds
  }

  private startCleanupTasks() {
    this.cleanupInterval = setInterval(() => {
      this.cleanupCompletedJobs();
      this.checkForFailedJobs();
    }, 300000); // Clean up every 5 minutes
  }

  private async updateAllNodeStatuses() {
    const promises = Array.from(this.nodes.values()).map(node => this.updateNodeStatus(node));
    await Promise.allSettled(promises);
  }

  private async checkScalingRules() {
    if (!this.config.autoScaling) return;

    const metrics = await this.getClusterMetrics();
    
    for (const rule of this.scalingRules.values()) {
      if (!rule.enabled) continue;

      let shouldScale = false;
      
      switch (rule.trigger) {
        case 'queue_length':
          shouldScale = metrics.queueLength > rule.threshold;
          break;
        case 'utilization':
          shouldScale = metrics.utilizationPercent > rule.threshold;
          break;
        case 'time':
          // Time-based scaling logic would go here
          break;
      }

      if (shouldScale && rule.action === 'scale_up') {
        await this.scaleUp(rule.maxNodes);
      } else if (!shouldScale && rule.action === 'scale_down') {
        await this.scaleDown(rule.minNodes);
      }
    }
  }

  private async scaleUp(maxNodes: number) {
    const currentNodeCount = this.nodes.size;
    if (currentNodeCount >= maxNodes) return;

    // In a real implementation, this would provision new nodes
    logger.info('Scaling up cluster', { current: currentNodeCount, target: maxNodes });
    
    // Simulate adding nodes
    const nodesToAdd = Math.min(2, maxNodes - currentNodeCount);
    for (let i = 0; i < nodesToAdd; i++) {
      const newNode = this.generateMockNodes()[0];
      newNode.id = `node-${Date.now()}-${i}`;
      newNode.name = `gpu-node-scaled-${i}`;
      this.nodes.set(newNode.id, newNode);
    }
  }

  private async scaleDown(minNodes: number) {
    const currentNodeCount = this.nodes.size;
    if (currentNodeCount <= minNodes) return;

    // Find nodes that can be safely removed (no running jobs)
    const removableNodes = Array.from(this.nodes.values())
      .filter(node => node.jobs.length === 0 && node.status === 'healthy')
      .slice(0, currentNodeCount - minNodes);

    logger.info('Scaling down cluster', { current: currentNodeCount, target: minNodes, removable: removableNodes.length });
    
    // In a real implementation, this would decommission nodes
    for (const node of removableNodes) {
      this.nodes.delete(node.id);
    }
  }

  private async updateMetrics() {
    // Update cluster metrics and store for dashboard
    // This would update a database or cache with current metrics
  }

  private cleanupCompletedJobs() {
    const now = Date.now();
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

    for (const [jobId, job] of this.jobs.entries()) {
      if (job.completedAt && (now - job.completedAt.getTime() > maxAge)) {
        this.jobs.delete(jobId);
        logger.info('Cleaned up old job', { jobId });
      }
    }
  }

  private checkForFailedJobs() {
    // Check for jobs that might have failed but weren't properly marked
    for (const job of this.jobs.values()) {
      if (job.status === 'running' && job.estimatedCompletionAt && Date.now() > job.estimatedCompletionAt.getTime() + 300000) {
        logger.warn('Job appears to be stuck, marking as failed', { jobId: job.id });
        this.completeJob(job.id, false);
      }
    }
  }

  private initializeScalingRules() {
    // Default scaling rules
    const defaultRules: Omit<ScalingRule, 'id'>[] = [
      {
        name: 'Queue Length Scale Up',
        enabled: true,
        trigger: 'queue_length',
        threshold: 10,
        action: 'scale_up',
        maxNodes: this.config.maxNodes,
        minNodes: this.config.minNodes
      },
      {
        name: 'High Utilization Scale Up',
        enabled: true,
        trigger: 'utilization',
        threshold: 80,
        action: 'scale_up',
        maxNodes: this.config.maxNodes,
        minNodes: this.config.minNodes
      },
      {
        name: 'Low Utilization Scale Down',
        enabled: true,
        trigger: 'utilization',
        threshold: 20,
        action: 'scale_down',
        maxNodes: this.config.maxNodes,
        minNodes: this.config.minNodes
      }
    ];

    for (const rule of defaultRules) {
      const ruleWithId: ScalingRule = {
        id: uuidv4(),
        ...rule
      };
      this.scalingRules.set(ruleWithId.id, ruleWithId);
    }
  }

  async getClusterCapacity(): Promise<{ totalGPUs: number; availableGPUs: number; totalNodes: number; availableNodes: number }> {
    const activeNodes = Array.from(this.nodes.values()).filter(node => node.status === 'healthy');
    const totalGPUs = activeNodes.reduce((sum, node) => sum + node.gpuCount, 0);
    const availableGPUs = activeNodes.reduce((sum, node) => {
      const usedGPUs = node.jobs.length; // Simplified: assume 1 GPU per job
      return sum + Math.max(0, node.gpuCount - usedGPUs);
    }, 0);

    return {
      totalGPUs,
      availableGPUs,
      totalNodes: activeNodes.length,
      availableNodes: activeNodes.length
    };
  }

  async addScalingRule(rule: Omit<ScalingRule, 'id'>): Promise<{ success: boolean; ruleId?: string; error?: string }> {
    try {
      const ruleId = uuidv4();
      const scalingRule: ScalingRule = { id: ruleId, ...rule };
      this.scalingRules.set(ruleId, scalingRule);
      
      logger.info('Scaling rule added', { ruleId, name: rule.name });
      return { success: true, ruleId };
    } catch (error) {
      logger.error('Failed to add scaling rule', error);
      return { success: false, error: error.message };
    }
  }

  async getScalingRules(): Promise<ScalingRule[]> {
    return Array.from(this.scalingRules.values());
  }

  async updateScalingRule(ruleId: string, updates: Partial<ScalingRule>): Promise<{ success: boolean; error?: string }> {
    const rule = this.scalingRules.get(ruleId);
    if (!rule) {
      return { success: false, error: 'Scaling rule not found' };
    }

    Object.assign(rule, updates);
    this.scalingRules.set(ruleId, rule);
    
    logger.info('Scaling rule updated', { ruleId });
    return { success: true };
  }

  async deleteScalingRule(ruleId: string): Promise<{ success: boolean; error?: string }> {
    if (!this.scalingRules.has(ruleId)) {
      return { success: false, error: 'Scaling rule not found' };
    }

    this.scalingRules.delete(ruleId);
    logger.info('Scaling rule deleted', { ruleId });
    return { success: true };
  }

  async getJobHistory(userId?: string, projectId?: string, limit: number = 50): Promise<GPUJob[]> {
    let jobs = Array.from(this.jobs.values());
    
    if (userId) {
      jobs = jobs.filter(job => job.userId === userId);
    }
    
    if (projectId) {
      jobs = jobs.filter(job => job.projectId === projectId);
    }
    
    // Sort by creation date, newest first
    jobs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return jobs.slice(0, limit);
  }

  async getAvailableGPUTypes(): Promise<{ type: string; count: number; memoryPerGPU: number; tflops: number }[]> {
    const types: Record<string, { count: number; totalMemory: number; tflops: number }> = {};
    
    for (const node of this.nodes.values()) {
      if (node.status === 'healthy') {
        if (!types[node.gpuType]) {
          types[node.gpuType] = { count: 0, totalMemory: 0, tflops: node.utilization.throughput };
        }
        types[node.gpuType].count += node.gpuCount;
        types[node.gpuType].totalMemory += node.totalMemory;
      }
    }

    return Object.entries(types).map(([type, info]) => ({
      type,
      count: info.count,
      memoryPerGPU: info.totalMemory / info.count / 1024, // Convert to GB
      tflops: info.tflops
    }));
  }

  shutdown() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    // Clean up all job intervals
    for (const job of this.jobs.values()) {
      if ((job as any).updateInterval) {
        clearInterval((job as any).updateInterval);
      }
    }

    logger.info('GPU cluster service shutdown');
  }
}