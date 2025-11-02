#!/usr/bin/env python3
"""
Example usage of the GPU Cluster Integration System

This script demonstrates how to:
1. Submit a training job to the GPU cluster
2. Monitor job progress
3. Integrate distributed training with your models
4. Handle failures and recovery

Usage:
    python gpu_cluster_example.py --job-name "my-training-job" --gpus 4 --epochs 100
"""

import argparse
import asyncio
import json
import time
import sys
import os
import logging
from typing import Dict, Any

import requests
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, TensorDataset

# Import our distributed training components
sys.path.append(os.path.join(os.path.dirname(__file__), '../backend/src/services'))
from distributedTraining import DistributedTrainer, TrainingConfig

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ExampleModel(nn.Module):
    """Example neural network for demonstration"""
    
    def __init__(self, input_size=784, hidden_size=128, num_classes=10):
        super(ExampleModel, self).__init__()
        self.fc1 = nn.Linear(input_size, hidden_size)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(hidden_size, hidden_size)
        self.fc3 = nn.Linear(hidden_size, num_classes)
        self.dropout = nn.Dropout(0.2)
        
    def forward(self, x):
        x = x.view(x.size(0), -1)  # Flatten input
        x = self.fc1(x)
        x = self.relu(x)
        x = self.dropout(x)
        x = self.fc2(x)
        x = self.relu(x)
        x = self.dropout(x)
        x = self.fc3(x)
        return x


def create_sample_data(num_samples=1000, input_size=784, num_classes=10):
    """Create sample training data for demonstration"""
    # Generate random input data
    X = torch.randn(num_samples, 1, 28, 28)  # MNIST-like images
    y = torch.randint(0, num_classes, (num_samples,))
    
    # Create dataset and dataloader
    dataset = TensorDataset(X, y)
    dataloader = DataLoader(dataset, batch_size=32, shuffle=True)
    
    return dataloader


class GPUClusterClient:
    """Client for interacting with the GPU cluster API"""
    
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        
    def submit_job(self, job_config: Dict[str, Any]) -> str:
        """Submit a training job to the cluster"""
        url = f"{self.base_url}/api/gpu-cluster/jobs"
        
        try:
            response = requests.post(url, json=job_config)
            response.raise_for_status()
            
            result = response.json()
            if result["success"]:
                job_id = result["data"]["jobId"]
                logger.info(f"Job submitted successfully with ID: {job_id}")
                return job_id
            else:
                raise Exception(f"Job submission failed: {result['error']}")
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to submit job: {e}")
            raise
    
    def get_job_status(self, job_id: str) -> Dict[str, Any]:
        """Get the status of a training job"""
        url = f"{self.base_url}/api/gpu-cluster/jobs/{job_id}"
        
        try:
            response = requests.get(url)
            response.raise_for_status()
            
            result = response.json()
            if result["success"]:
                return result["data"]
            else:
                raise Exception(f"Failed to get job status: {result['error']}")
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to get job status: {e}")
            raise
    
    def get_job_logs(self, job_id: str, limit: int = 100) -> list:
        """Get logs for a training job"""
        url = f"{self.base_url}/api/gpu-cluster/jobs/{job_id}/logs?limit={limit}"
        
        try:
            response = requests.get(url)
            response.raise_for_status()
            
            result = response.json()
            if result["success"]:
                return result["data"]
            else:
                raise Exception(f"Failed to get job logs: {result['error']}")
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to get job logs: {e}")
            raise
    
    def cancel_job(self, job_id: str) -> bool:
        """Cancel a training job"""
        url = f"{self.base_url}/api/gpu-cluster/jobs/{job_id}/cancel"
        
        try:
            response = requests.post(url)
            response.raise_for_status()
            
            result = response.json()
            if result["success"]:
                logger.info(f"Job {job_id} cancelled successfully")
                return True
            else:
                raise Exception(f"Failed to cancel job: {result['error']}")
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to cancel job: {e}")
            raise
    
    def get_cluster_metrics(self) -> Dict[str, Any]:
        """Get current cluster metrics"""
        url = f"{self.base_url}/api/gpu-cluster/metrics"
        
        try:
            response = requests.get(url)
            response.raise_for_status()
            
            result = response.json()
            if result["success"]:
                return result["data"]
            else:
                raise Exception(f"Failed to get cluster metrics: {result['error']}")
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Failed to get cluster metrics: {e}")
            raise


async def submit_training_job(args):
    """Submit a training job to the GPU cluster"""
    client = GPUClusterClient(args.cluster_url)
    
    # Prepare job configuration
    job_config = {
        "name": args.job_name,
        "userId": args.user_id,
        "projectId": args.project_id,
        "priority": args.priority,
        "resources": {
            "gpus": args.gpus,
            "gpuMemory": args.gpu_memory,
            "cpuCores": args.cpu_cores,
            "ram": args.ram,
            "gpuType": args.gpu_type,
            "network": "high_bandwidth",
            "specialFeatures": ["pytorch", "cuda"]
        },
        "dockerImage": "pytorch/pytorch:latest",
        "command": f"python train_model.py --epochs {args.epochs} --batch-size {args.batch_size} --model {args.model}",
        "estimatedDuration": args.epochs * 3600  # Estimate 1 hour per epoch
    }
    
    logger.info("Submitting training job to cluster...")
    job_id = client.submit_job(job_config)
    
    # Monitor job progress
    logger.info("Monitoring job progress...")
    await monitor_job_progress(client, job_id, args.watch)
    
    return job_id


async def monitor_job_progress(client: GPUClusterClient, job_id: str, watch: bool = True):
    """Monitor the progress of a training job"""
    
    if not watch:
        # Just get initial status
        status = client.get_job_status(job_id)
        print(f"Job Status: {json.dumps(status, indent=2)}")
        return
    
    logger.info(f"Monitoring job {job_id}...")
    
    while True:
        try:
            status = client.get_job_status(job_id)
            
            print(f"\n[{time.strftime('%Y-%m-%d %H:%M:%S')}] Job Status Update:")
            print(f"  Status: {status['status']}")
            print(f"  Priority: {status['priority']}")
            print(f"  Created: {status['createdAt']}")
            
            if 'startedAt' in status:
                print(f"  Started: {status['startedAt']}")
            
            if 'completedAt' in status:
                print(f"  Completed: {status['completedAt']}")
                if 'actualDuration' in status:
                    duration_minutes = status['actualDuration'] / 60
                    print(f"  Duration: {duration_minutes:.1f} minutes")
            
            if status['status'] in ['completed', 'failed', 'cancelled']:
                logger.info(f"Job {job_id} finished with status: {status['status']}")
                
                # Show final logs
                logs = client.get_job_logs(job_id, 20)
                print(f"\nLast {len(logs)} log entries:")
                for log in logs:
                    timestamp = log['timestamp'].split('T')[1].split('.')[0]
                    print(f"  [{timestamp}] {log['level'].upper()}: {log['message']}")
                
                break
            
            # Wait before next check
            await asyncio.sleep(30)  # Check every 30 seconds
            
        except KeyboardInterrupt:
            logger.info("Monitoring interrupted by user")
            break
        except Exception as e:
            logger.error(f"Error monitoring job: {e}")
            await asyncio.sleep(60)  # Wait longer on error


async def run_distributed_training_example(args):
    """Example of running distributed training with the cluster integration"""
    
    logger.info("Starting distributed training example...")
    
    # Create training configuration
    config = TrainingConfig(
        job_id=f"distributed-training-{int(time.time())}",
        world_size=args.gpus,
        rank=0,
        local_rank=0,
        master_addr=args.master_addr or "localhost",
        master_port=args.master_port or 29500,
        model_name=args.model,
        batch_size=args.batch_size,
        learning_rate=args.learning_rate,
        num_epochs=args.epochs,
        data_path=args.data_path or "/tmp/sample_data",
        gpu_type=args.gpu_type,
        gpu_memory_required=args.gpu_memory,
        cpu_cores_required=args.cpu_cores,
        ram_required=args.ram,
        enable_checkpointing=True,
        checkpoint_interval=100,
        max_failures=3,
        auto_recovery=True,
        mixed_precision=True,
        gradient_accumulation_steps=4
    )
    
    # Initialize distributed trainer
    trainer = DistributedTrainer(config)
    trainer.initialize_distributed()
    
    # Create model and setup training components
    model = ExampleModel()
    optimizer = optim.Adam(model.parameters(), lr=config.learning_rate)
    criterion = nn.CrossEntropyLoss()
    
    trainer.setup_model_optimizer(model, optimizer, criterion=criterion)
    
    # Create sample data
    logger.info("Creating sample training data...")
    train_loader = create_sample_data(1000)
    val_loader = create_sample_data(200)
    
    # Run training (in a real scenario, you would run the actual training)
    logger.info("Starting training loop...")
    
    try:
        # For this example, we'll simulate training
        for epoch in range(args.epochs):
            logger.info(f"Epoch {epoch + 1}/{args.epochs}")
            
            # Train one epoch
            metrics = trainer.train_epoch(train_loader)
            logger.info(f"Training metrics: {metrics}")
            
            # Validate
            val_metrics = trainer.validate(val_loader)
            logger.info(f"Validation metrics: {val_metrics}")
            
            # Checkpoint periodically
            if (epoch + 1) % 10 == 0:
                trainer.save_checkpoint()
            
            # Simulate some time
            await asyncio.sleep(1)
        
        # Save final checkpoint
        trainer.save_checkpoint(is_final=True)
        logger.info("Training completed successfully!")
        
    except Exception as e:
        logger.error(f"Training failed: {e}")
        await trainer.handle_failure("training_error", e)
    finally:
        await trainer.cleanup()


def check_cluster_health(args):
    """Check the health and status of the GPU cluster"""
    client = GPUClusterClient(args.cluster_url)
    
    try:
        # Get cluster metrics
        metrics = client.get_cluster_metrics()
        
        print("=== GPU Cluster Health Report ===")
        print(f"Total Nodes: {metrics['totalNodes']}")
        print(f"Active Nodes: {metrics['activeNodes']}")
        print(f"Total GPUs: {metrics['totalGPUs']}")
        print(f"Available GPUs: {metrics['availableGPUs']}")
        print(f"Utilization: {metrics['utilizationPercent']:.1f}%")
        print(f"Queue Length: {metrics['queueLength']}")
        print(f"Completed Jobs: {metrics['completedJobs']}")
        print(f"Failed Jobs: {metrics['failedJobs']}")
        print(f"Average Wait Time: {metrics['averageWaitTime']:.1f} minutes")
        print(f"Cost per Hour: ${metrics['costPerHour']:.2f}")
        
        # Health status
        if metrics['utilizationPercent'] > 90:
            print("\n⚠️  WARNING: High GPU utilization detected!")
        
        if metrics['queueLength'] > 10:
            print("\n⚠️  WARNING: Large job queue detected!")
        
        if metrics['failedJobs'] > metrics['completedJobs'] * 0.1:
            print("\n⚠️  WARNING: High failure rate detected!")
        
        if metrics['activeNodes'] == metrics['totalNodes']:
            print("\n✅ Cluster is fully operational")
        else:
            print(f"\n⚠️  WARNING: {metrics['totalNodes'] - metrics['activeNodes']} nodes offline")
            
    except Exception as e:
        print(f"Failed to get cluster health: {e}")


def main():
    parser = argparse.ArgumentParser(description="GPU Cluster Integration Example")
    subparsers = parser.add_subparsers(dest="command", help="Available commands")
    
    # Common arguments
    parser.add_argument("--cluster-url", default="http://localhost:8000", 
                       help="GPU cluster API URL")
    
    # Submit command
    submit_parser = subparsers.add_parser("submit", help="Submit a training job")
    submit_parser.add_argument("--job-name", required=True, help="Job name")
    submit_parser.add_argument("--user-id", default="example-user", help="User ID")
    submit_parser.add_argument("--project-id", default="example-project", help="Project ID")
    submit_parser.add_argument("--priority", type=int, default=2, choices=[1, 2, 3, 4], 
                              help="Job priority (1=low, 4=critical)")
    submit_parser.add_argument("--gpus", type=int, default=1, help="Number of GPUs")
    submit_parser.add_argument("--gpu-memory", type=int, default=8, help="GPU memory per GPU (GB)")
    submit_parser.add_argument("--cpu-cores", type=int, default=4, help="CPU cores")
    submit_parser.add_argument("--ram", type=int, default=16, help="RAM (GB)")
    submit_parser.add_argument("--gpu-type", default="any", 
                              choices=["any", "V100", "A100", "RTX3090", "RTX4090", "H100"],
                              help="GPU type")
    submit_parser.add_argument("--epochs", type=int, default=10, help="Number of epochs")
    submit_parser.add_argument("--batch-size", type=int, default=32, help="Batch size")
    submit_parser.add_argument("--model", default="resnet50", help="Model name")
    submit_parser.add_argument("--watch", action="store_true", help="Monitor job progress")
    
    # Distributed training command
    dist_parser = subparsers.add_parser("distributed", help="Run distributed training example")
    dist_parser.add_argument("--gpus", type=int, default=1, help="Number of GPUs")
    dist_parser.add_argument("--epochs", type=int, default=5, help="Number of epochs")
    dist_parser.add_argument("--batch-size", type=int, default=32, help="Batch size")
    dist_parser.add_argument("--learning-rate", type=float, default=0.001, help="Learning rate")
    dist_parser.add_argument("--model", default="example", help="Model name")
    dist_parser.add_argument("--gpu-type", default="any", 
                            choices=["any", "V100", "A100", "RTX3090", "RTX4090", "H100"],
                            help="GPU type")
    dist_parser.add_argument("--master-addr", help="Master node address")
    dist_parser.add_argument("--master-port", type=int, default=29500, help="Master node port")
    dist_parser.add_argument("--gpu-memory", type=int, default=8, help="GPU memory per GPU (GB)")
    dist_parser.add_argument("--cpu-cores", type=int, default=4, help="CPU cores")
    dist_parser.add_argument("--ram", type=int, default=16, help="RAM (GB)")
    dist_parser.add_argument("--data-path", help="Path to training data")
    
    # Health check command
    health_parser = subparsers.add_parser("health", help="Check cluster health")
    
    args = parser.parse_args()
    
    if args.command == "submit":
        asyncio.run(submit_training_job(args))
    elif args.command == "distributed":
        asyncio.run(run_distributed_training_example(args))
    elif args.command == "health":
        check_cluster_health(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()