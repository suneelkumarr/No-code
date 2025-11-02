import { Request, Response } from 'express';
import { Queue, Worker, Job, QueueScheduler } from 'bullmq';
import { createClient } from 'redis';
import { io, Socket } from 'socket.io-client';
import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import optuna from 'optuna';
import { create as createTorch } from 'torch';
import { create as createTF } from '@tensorflow/tfjs-node';
import { pipeline, pipeline as hfPipeline } from '@huggingface/transformers';

// Training job interfaces
export interface TrainingJob {
  id: string;
  userId: string;
  status: 'queued' | 'preparing' | 'training' | 'completed' | 'error' | 'stopped';
  config: ModelConfig;
  progress: TrainingProgress;
  logs: TrainingLog[];
  checkpoints: Checkpoint[];
  createdAt: Date;
  updatedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
}

export interface ModelConfig {
  dataset: {
    name: string;
    type: 'image' | 'text' | 'tabular' | 'audio';
    size: number;
    path: string;
    validation_split: number;
    preprocessing: {
      normalization: boolean;
      augmentation: boolean;
      tokenization: boolean;
      resizing: string;
    };
  };
  architecture: {
    type: 'CNN' | 'RNN' | 'Transformer' | 'ResNet' | 'BERT' | 'GPT' | 'Custom';
    framework: 'pytorch' | 'tensorflow' | 'transformers';
    layers: ArchitectureLayer[];
    parameters: Record<string, any>;
  };
  hyperparameters: HyperparameterConfig;
  distributed?: {
    enabled: boolean;
    strategy: 'data_parallel' | 'model_parallel' | 'pipeline_parallel';
    num_gpus: number;
    num_nodes: number;
    master_address: string;
    master_port: number;
    backend: 'nccl' | 'gloo' | 'mpi';
  };
  optuna?: {
    enabled: boolean;
    n_trials: number;
    optimization_metric: string;
    direction: 'maximize' | 'minimize';
    timeout: number;
  };
}

export interface ArchitectureLayer {
  type: string;
  name: string;
  config: Record<string, any>;
}

export interface HyperparameterConfig {
  learning_rate: number;
  batch_size: number;
  epochs: number;
  optimizer: 'Adam' | 'SGD' | 'RMSprop';
  loss_function: string;
  metrics: string[];
  scheduler?: {
    type: 'step' | 'cosine' | 'exponential' | 'reduce_on_plateau';
    step_size?: number;
    gamma?: number;
  };
  regularization?: {
    dropout_rate: number;
    weight_decay: number;
    l1_lambda: number;
    l2_lambda: number;
  };
  advanced?: {
    gradient_clipping: number;
    warmup_steps: number;
    label_smoothing: number;
    mixup_alpha: number;
  };
}

export interface TrainingProgress {
  epoch: number;
  total_epochs: number;
  batch: number;
  total_batches: number;
  loss: number;
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1?: number;
  learning_rate: number;
  elapsed_time: number;
  eta: number;
  memory_usage: {
    cpu: number;
    gpu: number[];
    ram: number;
  };
  gradients: {
    norm: number;
    clipped: boolean;
  };
  validation_loss?: number;
  validation_accuracy?: number;
}

export interface TrainingLog {
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  data?: any;
}

export interface Checkpoint {
  id: string;
  job_id: string;
  name: string;
  epoch: number;
  total_epochs: number;
  timestamp: string;
  file_size: number;
  metrics: {
    loss: number;
    accuracy: number;
    validation_loss?: number;
    validation_accuracy?: number;
  };
  metadata: {
    architecture: string;
    hyperparameters: Record<string, any>;
    dataset_info: Record<string, any>;
  };
  status: 'saving' | 'saved' | 'error' | 'corrupted';
}

export interface NodeInfo {
  node_id: string;
  rank: number;
  address: string;
  gpu_count: number;
  gpu_info: GPUInfo[];
  status: 'online' | 'offline' | 'busy' | 'error';
  last_heartbeat: string;
}

export interface GPUInfo {
  id: number;
  name: string;
  memory: number;
  utilization: number;
  temperature: number;
}

export interface DistributedSystemInfo {
  total_gpus: number;
  available_gpus: number;
  total_memory: number;
  cluster_status: 'healthy' | 'degraded' | 'unhealthy';
}

export class TrainingService {
  private redisClient: any;
  private trainingQueue: Queue;
  private optimizationQueue: Queue;
  private queueScheduler: QueueScheduler;
  private trainingWorker: Worker;
  private optimizationWorker: Worker;
  private activeJobs: Map<string, TrainingJob> = new Map();
  private socketConnections: Map<string, Socket> = new Map();

  constructor() {
    this.initializeRedis();
    this.initializeQueues();
    this.initializeWorkers();
    this.setupSocketHandlers();
  }

  private async initializeRedis() {
    this.redisClient = createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD
    });

    await this.redisClient.connect();
    console.log('Connected to Redis');
  }

  private initializeQueues() {
    this.trainingQueue = new Queue('training-jobs', {
      connection: this.redisClient
    });

    this.optimizationQueue = new Queue('optimization-jobs', {
      connection: this.redisClient
    });

    this.queueScheduler = new QueueScheduler('training-jobs', {
      connection: this.redisClient
    });

    this.queueScheduler = new QueueScheduler('optimization-jobs', {
      connection: this.redisClient
    });
  }

  private initializeWorkers() {
    // Training worker
    this.trainingWorker = new Worker('training-jobs', async (job: Job) => {
      return await this.processTrainingJob(job);
    }, {
      connection: this.redisClient,
      concurrency: 2
    });

    // Hyperparameter optimization worker
    this.optimizationWorker = new Worker('optimization-jobs', async (job: Job) => {
      return await this.processOptimizationJob(job);
    }, {
      connection: this.redisClient,
      concurrency: 1
    });

    // Setup worker event handlers
    this.trainingWorker.on('completed', (job: Job, result: any) => {
      console.log(`Training job ${job.id} completed`);
      this.updateJobStatus(job.data.jobId, 'completed', result);
    });

    this.trainingWorker.on('failed', (job: Job, error: Error) => {
      console.error(`Training job ${job.id} failed:`, error);
      this.updateJobStatus(job.data.jobId, 'error', null, error.message);
    });
  }

  private setupSocketHandlers() {
    // This would be called from the main socket setup
    // For now, we'll handle WebSocket connections through the main app
  }

  // Dataset upload and validation
  async uploadDataset(req: Request, res: Response): Promise<void> {
    try {
      const files = req.files as Express.Multer.File[];
      const { datasetType, validationSplit, preprocessing } = req.body;

      if (!files || files.length === 0) {
        res.status(400).json({ error: 'No files uploaded' });
        return;
      }

      // Validate dataset
      const validationResult = await this.validateDataset(files, datasetType);
      if (!validationResult.valid) {
        res.status(400).json({ error: validationResult.error });
        return;
      }

      // Process and store dataset
      const datasetInfo = await this.processDataset(files, {
        type: datasetType,
        validation_split: parseFloat(validationSplit),
        preprocessing: JSON.parse(preprocessing)
      });

      res.json({
        success: true,
        datasetName: datasetInfo.name,
        datasetPath: datasetInfo.path,
        totalSize: datasetInfo.totalSize,
        samples: datasetInfo.samples
      });

    } catch (error) {
      console.error('Dataset upload error:', error);
      res.status(500).json({ error: 'Failed to upload dataset' });
    }
  }

  private async validateDataset(files: Express.Multer.File[], type: string): Promise<{ valid: boolean; error?: string }> {
    const maxFiles = 10000;
    const maxSize = 500 * 1024 * 1024; // 500MB

    if (files.length > maxFiles) {
      return { valid: false, error: `Too many files. Maximum ${maxFiles} allowed.` };
    }

    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > maxSize) {
      return { valid: false, error: 'Dataset size exceeds 500MB limit.' };
    }

    // Type-specific validation
    for (const file of files.slice(0, 10)) { // Check first 10 files
      const ext = path.extname(file.originalname).toLowerCase();
      
      switch (type) {
        case 'image':
          if (!['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg'].includes(ext)) {
            return { valid: false, error: `Invalid image format: ${ext}` };
          }
          break;
        case 'text':
          if (!['.txt', '.csv', '.json'].includes(ext)) {
            return { valid: false, error: `Invalid text format: ${ext}` };
          }
          break;
        case 'audio':
          if (!['.mp3', '.wav', '.flac', '.aac'].includes(ext)) {
            return { valid: false, error: `Invalid audio format: ${ext}` };
          }
          break;
      }
    }

    return { valid: true };
  }

  private async processDataset(files: Express.Multer.File[], config: any): Promise<any> {
    const datasetId = uuidv4();
    const datasetPath = path.join('/tmp/datasets', datasetId);
    
    // Create dataset directory
    await fs.promises.mkdir(datasetPath, { recursive: true });

    // Move files to dataset directory
    const samples = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const filename = `${i.toString().padStart(6, '0')}_${file.originalname}`;
      const filePath = path.join(datasetPath, filename);
      
      await fs.promises.rename(file.path, filePath);
      
      samples.push({
        id: `sample_${i}`,
        path: filename,
        label: 'unknown', // Would be extracted from filename or processed
        metadata: {
          size: file.size,
          type: path.extname(file.originalname)
        }
      });
    }

    return {
      id: datasetId,
      name: `Dataset_${datasetId}`,
      path: datasetPath,
      totalSize: files.reduce((sum, file) => sum + file.size, 0),
      samples,
      config
    };
  }

  // Start training job
  async startTraining(req: Request, res: Response): Promise<void> {
    try {
      const config: ModelConfig = req.body;
      const jobId = uuidv4();

      // Create training job
      const trainingJob: TrainingJob = {
        id: jobId,
        userId: req.user?.id || 'anonymous',
        status: 'queued',
        config,
        progress: this.createInitialProgress(),
        logs: [],
        checkpoints: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.activeJobs.set(jobId, trainingJob);

      // Add to queue
      await this.trainingQueue.add('train-model', {
        jobId,
        config,
        userId: trainingJob.userId
      }, {
        removeOnComplete: 50,
        removeOnFail: 100
      });

      res.json({
        success: true,
        jobId,
        message: 'Training job queued successfully'
      });

    } catch (error) {
      console.error('Start training error:', error);
      res.status(500).json({ error: 'Failed to start training' });
    }
  }

  // Get training job status
  async getTrainingJob(req: Request, res: Response): Promise<void> {
    try {
      const { jobId } = req.params;
      const job = this.activeJobs.get(jobId);

      if (!job) {
        res.status(404).json({ error: 'Training job not found' });
        return;
      }

      res.json({
        success: true,
        job: {
          id: job.id,
          status: job.status,
          progress: job.progress,
          config: job.config,
          createdAt: job.createdAt,
          updatedAt: job.updatedAt,
          startedAt: job.startedAt,
          completedAt: job.completedAt,
          error: job.error
        }
      });

    } catch (error) {
      console.error('Get training job error:', error);
      res.status(500).json({ error: 'Failed to get training job' });
    }
  }

  // Pause training
  async pauseTraining(req: Request, res: Response): Promise<void> {
    try {
      const { jobId } = req.params;
      const job = this.activeJobs.get(jobId);

      if (!job) {
        res.status(404).json({ error: 'Training job not found' });
        return;
      }

      // Send pause signal to training process
      await this.sendControlSignal(jobId, 'pause');
      
      job.status = 'paused';
      job.updatedAt = new Date();

      this.broadcastToJob(jobId, 'status', 'paused');

      res.json({ success: true, message: 'Training paused' });

    } catch (error) {
      console.error('Pause training error:', error);
      res.status(500).json({ error: 'Failed to pause training' });
    }
  }

  // Resume training
  async resumeTraining(req: Request, res: Response): Promise<void> {
    try {
      const { jobId } = req.params;
      const job = this.activeJobs.get(jobId);

      if (!job) {
        res.status(404).json({ error: 'Training job not found' });
        return;
      }

      // Send resume signal to training process
      await this.sendControlSignal(jobId, 'resume');
      
      job.status = 'training';
      job.updatedAt = new Date();

      this.broadcastToJob(jobId, 'status', 'training');

      res.json({ success: true, message: 'Training resumed' });

    } catch (error) {
      console.error('Resume training error:', error);
      res.status(500).json({ error: 'Failed to resume training' });
    }
  }

  // Stop training
  async stopTraining(req: Request, res: Response): Promise<void> {
    try {
      const { jobId } = req.params;
      const job = this.activeJobs.get(jobId);

      if (!job) {
        res.status(404).json({ error: 'Training job not found' });
        return;
      }

      // Send stop signal to training process
      await this.sendControlSignal(jobId, 'stop');
      
      job.status = 'stopped';
      job.updatedAt = new Date();

      this.broadcastToJob(jobId, 'status', 'stopped');

      res.json({ success: true, message: 'Training stopped' });

    } catch (error) {
      console.error('Stop training error:', error);
      res.status(500).json({ error: 'Failed to stop training' });
    }
  }

  // Get checkpoints
  async getCheckpoints(req: Request, res: Response): Promise<void> {
    try {
      const checkpoints = await this.listCheckpoints();
      res.json({ success: true, checkpoints });

    } catch (error) {
      console.error('Get checkpoints error:', error);
      res.status(500).json({ error: 'Failed to get checkpoints' });
    }
  }

  // Save checkpoint
  async saveCheckpoint(req: Request, res: Response): Promise<void> {
    try {
      const { jobId } = req.params;
      const { name, auto_save } = req.body;
      
      const checkpoint = await this.createCheckpoint(jobId, name, auto_save);
      
      res.json({
        success: true,
        checkpoint
      });

    } catch (error) {
      console.error('Save checkpoint error:', error);
      res.status(500).json({ error: 'Failed to save checkpoint' });
    }
  }

  // Load checkpoint
  async loadCheckpoint(req: Request, res: Response): Promise<void> {
    try {
      const { checkpointId } = req.params;
      const { job_id } = req.body;
      
      await this.restoreFromCheckpoint(checkpointId, job_id);
      
      res.json({
        success: true,
        message: 'Checkpoint loaded successfully'
      });

    } catch (error) {
      console.error('Load checkpoint error:', error);
      res.status(500).json({ error: 'Failed to load checkpoint' });
    }
  }

  // Hyperparameter optimization with Optuna
  async startOptimization(req: Request, res: Response): Promise<void> {
    try {
      const { base_config, optuna_config, architecture_type } = req.body;
      const optimizationId = uuidv4();

      await this.optimizationQueue.add('optimize-hyperparameters', {
        optimizationId,
        base_config,
        optuna_config,
        architecture_type
      }, {
        removeOnComplete: 10,
        removeOnFail: 20
      });

      res.json({
        success: true,
        optimizationId,
        message: 'Optimization started'
      });

    } catch (error) {
      console.error('Start optimization error:', error);
      res.status(500).json({ error: 'Failed to start optimization' });
    }
  }

  // Distributed training management
  async getDistributedSystemInfo(req: Request, res: Response): Promise<void> {
    try {
      const systemInfo = await this.getSystemInfo();
      res.json(systemInfo);

    } catch (error) {
      console.error('Get system info error:', error);
      res.status(500).json({ error: 'Failed to get system information' });
    }
  }

  async getAvailableNodes(req: Request, res: Response): Promise<void> {
    try {
      const nodes = await this.discoverNodes();
      res.json({ nodes });

    } catch (error) {
      console.error('Get nodes error:', error);
      res.status(500).json({ error: 'Failed to get available nodes' });
    }
  }

  async startDistributedCluster(req: Request, res: Response): Promise<void> {
    try {
      const config = req.body;
      const clusterId = await this.initializeDistributedCluster(config);
      
      res.json({
        success: true,
        clusterId,
        message: 'Distributed cluster initialized'
      });

    } catch (error) {
      console.error('Start cluster error:', error);
      res.status(500).json({ error: 'Failed to start distributed cluster' });
    }
  }

  async testDistributedConnectivity(req: Request, res: Response): Promise<void> {
    try {
      const config = req.body;
      const result = await this.testClusterConnectivity(config);
      
      res.json(result);

    } catch (error) {
      console.error('Test connectivity error:', error);
      res.status(500).json({ error: 'Failed to test connectivity' });
    }
  }

  // Private helper methods

  private createInitialProgress(): TrainingProgress {
    return {
      epoch: 0,
      total_epochs: 0,
      batch: 0,
      total_batches: 0,
      loss: 0,
      learning_rate: 0,
      elapsed_time: 0,
      eta: 0,
      memory_usage: {
        cpu: 0,
        gpu: [],
        ram: 0
      },
      gradients: {
        norm: 0,
        clipped: false
      }
    };
  }

  private async processTrainingJob(job: Job): Promise<any> {
    const { jobId, config, userId } = job.data;
    const jobRecord = this.activeJobs.get(jobId);
    
    if (!jobRecord) {
      throw new Error('Job not found in active jobs');
    }

    try {
      // Update status to preparing
      await this.updateJobStatus(jobId, 'preparing');
      
      // Create training script based on framework
      const scriptPath = await this.createTrainingScript(config);
      
      // Update status to training
      await this.updateJobStatus(jobId, 'training');
      
      // Start training process
      const trainingProcess = spawn('python3', [scriptPath], {
        env: {
          ...process.env,
          TRAINING_JOB_ID: jobId,
          TRAINING_CONFIG: JSON.stringify(config)
        }
      });

      // Handle process output
      trainingProcess.stdout.on('data', (data) => {
        this.handleTrainingOutput(jobId, data.toString());
      });

      trainingProcess.stderr.on('data', (data) => {
        this.handleTrainingError(jobId, data.toString());
      });

      trainingProcess.on('close', (code) => {
        if (code === 0) {
          this.updateJobStatus(jobId, 'completed');
        } else {
          this.updateJobStatus(jobId, 'error', null, `Process exited with code ${code}`);
        }
      });

      // Wait for completion or cancellation
      return await new Promise((resolve, reject) => {
        trainingProcess.on('exit', (code) => {
          if (code === 0) {
            resolve({ success: true });
          } else {
            reject(new Error(`Training failed with exit code ${code}`));
          }
        });
      });

    } catch (error) {
      await this.updateJobStatus(jobId, 'error', null, error.message);
      throw error;
    }
  }

  private async processOptimizationJob(job: Job): Promise<any> {
    const { optimizationId, base_config, optuna_config, architecture_type } = job.data;
    
    try {
      const study = new optuna.Study({
        study_name: `optimization_${optimizationId}`,
        storage: `sqlite:///optimization_${optimizationId}.db`,
        load_if_exists: true
      });

      // Define optimization objective
      study.optimize(async (trial) => {
        const params = this.generateTrialParameters(trial, architecture_type);
        const trialConfig = { ...base_config, hyperparameters: { ...base_config.hyperparameters, ...params } };
        
        // Run training with trial parameters
        const result = await this.runOptimizationTrial(optimizationId, trialConfig);
        return result.metric_value;
      }, {
        n_trials: optuna_config.n_trials,
        timeout: optuna_config.timeout
      });

      return {
        best_params: study.best_params,
        best_value: study.best_value,
        n_trials: study.trials.length
      };

    } catch (error) {
      console.error('Optimization error:', error);
      throw error;
    }
  }

  private generateTrialParameters(trial: any, architectureType: string): Record<string, any> {
    const params: Record<string, any> = {};

    // Learning rate
    params.learning_rate = trial.suggest_float('learning_rate', 1e-6, 1e-1, log: true);
    
    // Batch size
    params.batch_size = trial.suggest_categorical('batch_size', [16, 32, 64, 128]);
    
    // Architecture-specific parameters
    if (architectureType === 'CNN') {
      params.dropout_rate = trial.suggest_float('dropout_rate', 0.0, 0.7);
    } else if (architectureType === 'Transformer') {
      params.num_layers = trial.suggest_int('num_layers', 3, 12);
      params.d_model = trial.suggest_categorical('d_model', [256, 512, 768, 1024]);
    }

    return params;
  }

  private async runOptimizationTrial(optimizationId: string, config: ModelConfig): Promise<any> {
    // Create temporary training job for optimization
    const tempJobId = `${optimizationId}_${Date.now()}`;
    
    try {
      // Run shortened training (e.g., 5 epochs instead of full training)
      const scriptPath = await this.createTrainingScript(config);
      
      return await new Promise((resolve, reject) => {
        const process = spawn('python3', [scriptPath], {
          env: {
            ...process.env,
            OPTIMIZATION_MODE: 'true',
            TRAINING_JOB_ID: tempJobId
          }
        });

        let result = '';
        process.stdout.on('data', (data) => {
          result += data.toString();
        });

        process.on('close', (code) => {
          if (code === 0) {
            try {
              const parsed = JSON.parse(result);
              resolve({
                success: true,
                metric_value: parsed.final_metric || parsed.accuracy || -parsed.final_loss
              });
            } catch (e) {
              reject(new Error('Failed to parse trial result'));
            }
          } else {
            reject(new Error(`Trial failed with code ${code}`));
          }
        });
      });

    } catch (error) {
      // Return a penalty for failed trials
      return { success: false, metric_value: 0.0 };
    }
  }

  private async createTrainingScript(config: ModelConfig): Promise<string> {
    const scriptPath = path.join('/tmp/scripts', `training_${Date.now()}.py`);
    
    // Create scripts directory
    await fs.promises.mkdir(path.dirname(scriptPath), { recursive: true });

    let scriptContent = '';

    switch (config.architecture.framework) {
      case 'pytorch':
        scriptContent = this.createPyTorchScript(config);
        break;
      case 'tensorflow':
        scriptContent = this.createTensorFlowScript(config);
        break;
      case 'transformers':
        scriptContent = this.createTransformersScript(config);
        break;
    }

    await fs.promises.writeFile(scriptPath, scriptContent);
    return scriptPath;
  }

  private createPyTorchScript(config: ModelConfig): string {
    return `
import torch
import torch.nn as nn
import torch.optim as optim
import torch.distributed as dist
from torch.utils.data import DataLoader
import torch.nn.functional as F
import json
import os
import sys
import time
import signal
from datetime import datetime

# Set environment variables
job_id = os.environ.get('TRAINING_JOB_ID')
config = json.loads(os.environ.get('TRAINING_CONFIG'))
optimization_mode = os.environ.get('OPTIMIZATION_MODE', 'false')

class TrainingLogger:
    def __init__(self, job_id):
        self.job_id = job_id
        self.logs = []
    
    def log(self, level, message, data=None):
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "level": level,
            "message": message,
            "data": data
        }
        self.logs.append(log_entry)
        print(f"[{level.upper()}] {message}")
        
    def emit_metrics(self, metrics):
        print(f"METRICS:{json.dumps(metrics)}")

logger = TrainingLogger(job_id)

class ModelBuilder:
    def __init__(self, config):
        self.config = config
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        logger.log('info', f'Using device: {self.device}')
    
    def build_model(self):
        arch_type = self.config['architecture']['type']
        
        if arch_type == 'CNN':
            return self.build_cnn()
        elif arch_type == 'RNN':
            return self.build_rnn()
        elif arch_type == 'Transformer':
            return self.build_transformer()
        else:
            raise ValueError(f'Unsupported architecture: {arch_type}')
    
    def build_cnn(self):
        layers = []
        for layer_config in self.config['architecture']['layers']:
            if layer_config['type'] == 'Conv2d':
                layers.append(nn.Conv2d(
                    in_channels=layer_config['config'].get('in_channels', 3),
                    out_channels=layer_config['config'].get('out_channels', 64),
                    kernel_size=layer_config['config'].get('kernel_size', 3),
                    padding=layer_config['config'].get('padding', 1)
                ))
            elif layer_config['type'] == 'ReLU':
                layers.append(nn.ReLU())
            elif layer_config['type'] == 'MaxPool2d':
                layers.append(nn.MaxPool2d(
                    kernel_size=layer_config['config'].get('kernel_size', 2)
                ))
            elif layer_config['type'] == 'Dropout':
                layers.append(nn.Dropout(
                    p=layer_config['config'].get('p', 0.5)
                ))
            elif layer_config['type'] == 'Linear':
                layers.append(nn.Linear(
                    in_features=layer_config['config'].get('in_features', 512),
                    out_features=layer_config['config'].get('out_features', 10)
                ))
        
        return nn.Sequential(*layers)

class TrainingLoop:
    def __init__(self, config):
        self.config = config
        self.job_id = os.environ.get('TRAINING_JOB_ID')
        self.logger = logger
        self.builder = ModelBuilder(config)
        self.model = self.builder.build_model().to(self.builder.device)
        self.optimizer = self.create_optimizer()
        self.criterion = self.create_loss_function()
        self.scheduler = self.create_scheduler()
        
        # Control signal handling
        signal.signal(signal.SIGTERM, self.handle_signal)
        signal.signal(signal.SIGINT, self.handle_signal)
        self.control_signal = None
    
    def create_optimizer(self):
        hyperparams = self.config['hyperparameters']
        if hyperparams['optimizer'] == 'Adam':
            return optim.Adam(self.model.parameters(), lr=hyperparams['learning_rate'])
        elif hyperparams['optimizer'] == 'SGD':
            return optim.SGD(self.model.parameters(), lr=hyperparams['learning_rate'])
        else:
            return optim.RMSprop(self.model.parameters(), lr=hyperparams['learning_rate'])
    
    def create_loss_function(self):
        loss_name = self.config['hyperparameters']['loss_function']
        if loss_name == 'CrossEntropyLoss':
            return nn.CrossEntropyLoss()
        elif loss_name == 'MSELoss':
            return nn.MSELoss()
        else:
            return nn.CrossEntropyLoss()
    
    def create_scheduler(self):
        scheduler_config = self.config['hyperparameters'].get('scheduler')
        if scheduler_config and scheduler_config['type'] == 'reduce_on_plateau':
            return optim.lr_scheduler.ReduceLROnPlateau(
                self.optimizer, mode='min', factor=0.1, patience=10
            )
        return None
    
    def handle_signal(self, signum, frame):
        if signum in [signal.SIGTERM, signal.SIGINT]:
            self.control_signal = 'stop'
    
    def train_epoch(self, dataloader, epoch):
        self.model.train()
        total_loss = 0
        correct = 0
        total = 0
        
        for batch_idx, (data, target) in enumerate(dataloader):
            data, target = data.to(self.builder.device), target.to(self.builder.device)
            
            # Check for control signals
            if self.control_signal == 'stop':
                logger.log('info', 'Received stop signal, terminating training')
                sys.exit(0)
            
            self.optimizer.zero_grad()
            output = self.model(data)
            loss = self.criterion(output, target)
            loss.backward()
            
            # Gradient clipping
            grad_config = self.config['hyperparameters'].get('advanced', {})
            if grad_config.get('gradient_clipping', 0) > 0:
                torch.nn.utils.clip_grad_norm_(
                    self.model.parameters(), 
                    grad_config['gradient_clipping']
                )
            
            self.optimizer.step()
            
            total_loss += loss.item()
            pred = output.argmax(dim=1, keepdim=True)
            correct += pred.eq(target.view_as(pred)).sum().item()
            total += target.size(0)
            
            # Emit real-time metrics
            metrics = {
                'type': 'metrics',
                'payload': {
                    'epoch': epoch,
                    'total_epochs': self.config['hyperparameters']['epochs'],
                    'batch': batch_idx + 1,
                    'total_batches': len(dataloader),
                    'loss': loss.item(),
                    'accuracy': correct / total if total > 0 else 0,
                    'learning_rate': self.optimizer.param_groups[0]['lr'],
                    'elapsed_time': time.time() - start_time,
                    'eta': (time.time() - start_time) * (self.config['hyperparameters']['epochs'] - epoch) / (epoch + 1),
                    'memory_usage': {
                        'cpu': psutil.cpu_percent(),
                        'gpu': [torch.cuda.utilization(i) for i in range(torch.cuda.device_count())] if torch.cuda.is_available() else [],
                        'ram': psutil.virtual_memory().percent
                    },
                    'gradients': {
                        'norm': torch.nn.utils.clip_grad_norm_(self.model.parameters(), float('inf')).item(),
                        'clipped': grad_config.get('gradient_clipping', 0) > 0
                    }
                }
            }
            self.logger.emit_metrics(metrics)
        
        return total_loss / len(dataloader), correct / total if total > 0 else 0
    
    def validate(self, dataloader):
        self.model.eval()
        total_loss = 0
        correct = 0
        total = 0
        
        with torch.no_grad():
            for data, target in dataloader:
                data, target = data.to(self.builder.device), target.to(self.builder.device)
                output = self.model(data)
                loss = self.criterion(output, target)
                
                total_loss += loss.item()
                pred = output.argmax(dim=1, keepdim=True)
                correct += pred.eq(target.view_as(pred)).sum().item()
                total += target.size(0)
        
        return total_loss / len(dataloader), correct / total if total > 0 else 0
    
    def train(self):
        global start_time
        start_time = time.time()
        
        logger.log('info', f'Starting training for job {self.job_id}')
        
        # Create dummy dataloaders (in real implementation, load actual dataset)
        train_loader = [('dummy', 'data')] * 100  # 100 batches
        val_loader = [('dummy', 'data')] * 20     # 20 validation batches
        
        epochs = self.config['hyperparameters']['epochs']
        if optimization_mode == 'true':
            epochs = min(5, epochs)  # Shorter training for optimization
        
        best_val_loss = float('inf')
        
        for epoch in range(epochs):
            logger.log('info', f'Starting epoch {epoch + 1}/{epochs}')
            
            # Training
            train_loss, train_acc = self.train_epoch(train_loader, epoch)
            
            # Validation
            val_loss, val_acc = self.validate(val_loader)
            
            # Learning rate scheduling
            if self.scheduler:
                self.scheduler.step(val_loss)
            
            logger.log('info', f'Epoch {epoch + 1}: Train Loss: {train_loss:.4f}, Train Acc: {train_acc:.4f}, Val Loss: {val_loss:.4f}, Val Acc: {val_acc:.4f}')
            
            # Save checkpoint if better
            if val_loss < best_val_loss:
                best_val_loss = val_loss
                checkpoint = {
                    'epoch': epoch + 1,
                    'model_state_dict': self.model.state_dict(),
                    'optimizer_state_dict': self.optimizer.state_dict(),
                    'loss': val_loss,
                    'accuracy': val_acc,
                    'config': self.config
                }
                torch.save(checkpoint, f'/tmp/checkpoints/checkpoint_epoch_{epoch + 1}.pth')
        
        # Final result
        final_metrics = {
            'final_loss': best_val_loss,
            'final_accuracy': 1.0 - best_val_loss,  # Dummy metric
            'total_epochs': epochs,
            'training_time': time.time() - start_time
        }
        
        print(f"RESULT:{json.dumps(final_metrics)}")
        logger.log('success', 'Training completed successfully')

if __name__ == '__main__':
    try:
        import psutil
        training_loop = TrainingLoop(config)
        training_loop.train()
    except Exception as e:
        logger.log('error', f'Training failed: {str(e)}')
        sys.exit(1)
`;
  }

  private createTensorFlowScript(config: ModelConfig): string {
    return `
import tensorflow as tf
import json
import os
import time
from datetime import datetime

# Similar implementation for TensorFlow
# ... (TensorFlow training script implementation)
print("TensorFlow training script would be implemented here")
`;
  }

  private createTransformersScript(config: ModelConfig): string {
    return `
import torch
from transformers import AutoTokenizer, AutoModel
import json
import os
import time
from datetime import datetime

# Similar implementation for Hugging Face Transformers
# ... (Transformers training script implementation)
print("Transformers training script would be implemented here")
`;
  }

  private async updateJobStatus(jobId: string, status: TrainingJob['status'], result?: any, error?: string): Promise<void> {
    const job = this.activeJobs.get(jobId);
    if (!job) return;

    job.status = status;
    job.updatedAt = new Date();

    if (status === 'training' && !job.startedAt) {
      job.startedAt = new Date();
    }

    if (status === 'completed') {
      job.completedAt = new Date();
    }

    if (error) {
      job.error = error;
    }

    this.broadcastToJob(jobId, 'status', status);
  }

  private broadcastToJob(jobId: string, type: string, data: any): void {
    // This would broadcast to all WebSocket clients subscribed to this job
    console.log(`Broadcasting to job ${jobId}: ${type} - ${JSON.stringify(data)}`);
  }

  private handleTrainingOutput(jobId: string, output: string): void {
    const lines = output.split('\n');
    
    for (const line of lines) {
      if (line.startsWith('METRICS:')) {
        try {
          const metrics = JSON.parse(line.substring(8));
          this.broadcastToJob(jobId, 'metrics', metrics);
        } catch (e) {
          console.error('Failed to parse metrics:', e);
        }
      }
    }
  }

  private handleTrainingError(jobId: string, error: string): void {
    const job = this.activeJobs.get(jobId);
    if (job) {
      job.logs.push({
        timestamp: new Date().toISOString(),
        level: 'error',
        message: error
      });
    }
  }

  private async sendControlSignal(jobId: string, signal: 'pause' | 'resume' | 'stop'): Promise<void> {
    // Send control signal to training process
    console.log(`Sending ${signal} signal to job ${jobId}`);
    // Implementation would send signal to actual training process
  }

  private async listCheckpoints(): Promise<Checkpoint[]> {
    const checkpointsPath = '/tmp/checkpoints';
    
    try {
      const files = await fs.promises.readdir(checkpointsPath);
      const checkpoints: Checkpoint[] = [];
      
      for (const file of files) {
        if (file.endsWith('.pth')) {
          const stats = await fs.promises.stat(path.join(checkpointsPath, file));
          checkpoints.push({
            id: file.replace('.pth', ''),
            job_id: 'unknown', // Would be extracted from file
            name: file,
            epoch: 0, // Would be extracted from checkpoint
            total_epochs: 0,
            timestamp: stats.mtime.toISOString(),
            file_size: stats.size,
            metrics: { loss: 0, accuracy: 0 },
            metadata: { architecture: '', hyperparameters: {}, dataset_info: {} },
            status: 'saved'
          });
        }
      }
      
      return checkpoints;
    } catch (error) {
      console.error('Error listing checkpoints:', error);
      return [];
    }
  }

  private async createCheckpoint(jobId: string, name: string, autoSave: boolean): Promise<Checkpoint> {
    // Implementation would save current model state
    const checkpoint: Checkpoint = {
      id: uuidv4(),
      job_id: jobId,
      name: name || `checkpoint_${Date.now()}`,
      epoch: 0,
      total_epochs: 100,
      timestamp: new Date().toISOString(),
      file_size: 1024 * 1024, // 1MB
      metrics: { loss: 0.5, accuracy: 0.8 },
      metadata: {
        architecture: 'CNN',
        hyperparameters: {},
        dataset_info: {}
      },
      status: 'saved'
    };
    
    return checkpoint;
  }

  private async restoreFromCheckpoint(checkpointId: string, jobId: string): Promise<void> {
    // Implementation would restore model from checkpoint
    console.log(`Restoring from checkpoint ${checkpointId} for job ${jobId}`);
  }

  private async getSystemInfo(): Promise<DistributedSystemInfo> {
    // Implementation would check actual system resources
    return {
      total_gpus: 4,
      available_gpus: 2,
      total_memory: 32 * 1024 * 1024 * 1024, // 32GB
      cluster_status: 'healthy'
    };
  }

  private async discoverNodes(): Promise<NodeInfo[]> {
    // Implementation would discover available nodes in cluster
    return [
      {
        node_id: 'node-1',
        rank: 0,
        address: 'localhost',
        gpu_count: 2,
        gpu_info: [
          { id: 0, name: 'RTX 4090', memory: 24, utilization: 50, temperature: 65 },
          { id: 1, name: 'RTX 4090', memory: 24, utilization: 30, temperature: 60 }
        ],
        status: 'online',
        last_heartbeat: new Date().toISOString()
      }
    ];
  }

  private async initializeDistributedCluster(config: any): Promise<string> {
    // Implementation would set up distributed training cluster
    return uuidv4();
  }

  private async testClusterConnectivity(config: any): Promise<any> {
    // Implementation would test connectivity between nodes
    return {
      success: true,
      nodes_tested: config.num_nodes,
      issues: []
    };
  }
}

export default TrainingService;