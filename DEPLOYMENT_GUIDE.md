# Enterprise No-Code AI Platform - Cloud Deployment Guide

This guide provides comprehensive instructions for deploying the enterprise no-code AI application builder platform on major cloud providers.

## 📋 Prerequisites

### Required
- Node.js 18+ and npm
- PostgreSQL 13+ 
- Redis 6+
- Git
- Cloud provider CLI tools

### Environment Variables
Create a `.env` file with the following variables:

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nocode_platform
DB_USERNAME=nocode
DB_PASSWORD=your_secure_password

# Redis
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12

# AI Providers
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
HUGGINGFACE_API_KEY=your_huggingface_api_key

# AWS (for deployment)
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1

# Application
NODE_ENV=production
PORT=8000
FRONTEND_URL=https://your-domain.com

# Security
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000
SESSION_SECRET=your_session_secret
```

---

## 🚀 AWS Deployment

### Option 1: Full AWS Deployment (Recommended)

The platform includes a comprehensive AWS deployment service that creates:
- VPC with public/private subnets
- RDS PostgreSQL with Multi-AZ
- ElastiCache Redis cluster
- EC2 application servers with auto-scaling
- Application Load Balancer
- S3 buckets for assets
- CloudFront CDN
- Route 53 for custom domains
- CloudWatch monitoring

#### Deployment Steps:

1. **Configure AWS Credentials**
   ```bash
   aws configure
   ```

2. **Set up infrastructure**
   ```bash
   cd backend
   npm install
   npm run build
   node dist/services/deploymentService.js
   ```

3. **Configure DNS**
   ```bash
   # Point your domain to CloudFront distribution
   # Or use Route 53 for automatic DNS management
   ```

### Option 2: Manual AWS Setup

#### Step 1: Create VPC and Networking

```bash
# Create VPC
aws ec2 create-vpc \
  --cidr-block 10.0.0.0/16 \
  --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=nocode-vpc}]'

# Create internet gateway
aws ec2 create-internet-gateway \
  --tag-specifications 'ResourceType=internet-gateway,Tags=[{Key=Name,Value=nocode-igw}]'

# Attach internet gateway to VPC
aws ec2 attach-internet-gateway \
  --vpc-id vpc-xxxxxxxx \
  --internet-gateway-id igw-xxxxxxxx

# Create public subnet
aws ec2 create-subnet \
  --vpc-id vpc-xxxxxxxx \
  --cidr-block 10.0.1.0/24 \
  --availability-zone us-east-1a

# Create route table and associate with subnet
```

#### Step 2: Set up RDS Database

```bash
# Create DB subnet group
aws rds create-db-subnet-group \
  --db-subnet-group-name nocode-db-subnet \
  --db-subnet-group-description "Subnet group for no-code platform" \
  --subnet-ids subnet-xxxxxxxx subnet-yyyyyyyy

# Create RDS instance
aws rds create-db-instance \
  --db-instance-identifier nocode-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 13.7 \
  --master-username nocode \
  --master-user-password your_secure_password \
  --allocated-storage 100 \
  --storage-type gp2 \
  --db-subnet-group-name nocode-db-subnet \
  --vpc-security-group-ids sg-xxxxxxxx
```

#### Step 3: Set up ElastiCache Redis

```bash
# Create cache subnet group
aws elasticache create-cache-subnet-group \
  --cache-subnet-group-name nocode-cache-subnet \
  --cache-subnet-group-description "Subnet group for cache" \
  --subnet-ids subnet-xxxxxxxx subnet-yyyyyyyy

# Create Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id nocode-cache \
  --engine redis \
  --cache-node-type cache.t3.micro \
  --num-cache-nodes 1 \
  --cache-subnet-group-name nocode-cache-subnet \
  --vpc-security-group-ids sg-xxxxxxxx
```

#### Step 4: Deploy Application Servers

```bash
# Create IAM role for EC2 instances
aws iam create-role \
  --role-name nocode-app-role \
  --assume-role-policy-document file://ec2-role-policy.json

# Create launch template
aws ec2 create-launch-template \
  --launch-template-name nocode-app-lt \
  --launch-template-data file://launch-template-data.json

# Create auto-scaling group
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name nocode-asg \
  --launch-template LaunchTemplateName=nocode-app-lt,Version=1 \
  --min-size 2 \
  --max-size 10 \
  --desired-capacity 2 \
  --vpc-zone-identifier "subnet-xxxxxxxx,subnet-yyyyyyyy"
```

#### Step 5: Set up Load Balancer

```bash
# Create target group
aws elbv2 create-target-group \
  --name nocode-tg \
  --protocol HTTP \
  --port 80 \
  --vpc-id vpc-xxxxxxxx \
  --health-check-path /health

# Create load balancer
aws elbv2 create-load-balancer \
  --name nocode-lb \
  --subnets subnet-xxxxxxxx subnet-yyyyyyyy \
  --security-groups sg-xxxxxxxx

# Create listener
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

#### Step 6: Configure CDN and DNS

```bash
# Create S3 bucket for assets
aws s3 mb s3://nocode-assets-your-project-id

# Create CloudFront distribution
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json

# Configure Route 53 (if using custom domain)
aws route53 change-resource-record-sets \
  --hosted-zone-id Z123456789 \
  --change-batch file://dns-changes.json
```

---

## 🔧 Google Cloud Platform (GCP) Deployment

### Prerequisites
- `gcloud` CLI installed and configured
- `kubectl` for GKE (optional)

### Deployment Steps:

#### Step 1: Set up Project and Networking

```bash
# Create project
gcloud projects create your-project-id --name="No-Code AI Platform"

# Set project
gcloud config set project your-project-id

# Enable required APIs
gcloud services enable compute.googleapis.com
gcloud services enable container.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable redis.googleapis.com

# Create VPC network
gcloud compute networks create nocode-vpc \
  --subnet-mode=custom \
  --description="Network for no-code AI platform"

# Create subnets
gcloud compute networks subnets create nocode-subnet \
  --network nocode-vpc \
  --range 10.0.1.0/24 \
  --region us-central1
```

#### Step 2: Set up Cloud SQL Database

```bash
# Create Cloud SQL instance
gcloud sql instances create nocode-db \
  --database-version=POSTGRES_13 \
  --tier=db-f1-micro \
  --region=us-central1

# Create database
gcloud sql databases create nocode_platform \
  --instance=nocode-db

# Create user
gcloud sql users create nocode \
  --instance=nocode-db \
  --password=your_secure_password
```

#### Step 3: Set up Memorystore Redis

```bash
# Create Redis instance
gcloud redis instances create nocode-cache \
  --size 1 \
  --region us-central1 \
  --redis-version redis_6_x \
  --tier basic
```

#### Step 4: Deploy to Google Kubernetes Engine (GKE)

```bash
# Create GKE cluster
gcloud container clusters create nocode-cluster \
  --zone us-central1-a \
  --num-nodes 2 \
  --enable-autoscaling \
  --min-nodes 2 \
  --max-nodes 10 \
  --machine-type e2-medium \
  --cluster-version 1.25

# Get credentials
gcloud container clusters get-credentials nocode-cluster \
  --zone us-central1-a

# Apply Kubernetes manifests
kubectl apply -f k8s/
```

#### Step 5: Set up Cloud Load Balancer

```bash
# Apply ingress configuration
kubectl apply -f k8s/ingress.yaml
```

---

## 🟣 Azure Deployment

### Prerequisites
- `az` CLI installed and configured
- `kubectl` for AKS (optional)

### Deployment Steps:

#### Step 1: Create Resource Group and Networking

```bash
# Create resource group
az group create --name nocode-rg --location eastus

# Create virtual network
az network vnet create \
  --resource-group nocode-rg \
  --name nocode-vnet \
  --address-prefix 10.0.0.0/16 \
  --subnet-name nocode-subnet \
  --subnet-prefix 10.0.1.0/24
```

#### Step 2: Set up Azure Database for PostgreSQL

```bash
# Create PostgreSQL server
az postgres server create \
  --resource-group nocode-rg \
  --name nocode-db-server \
  --location eastus \
  --admin-user nocode \
  --admin-password your_secure_password \
  --sku-name B_Gen5_1

# Create database
az postgres db create \
  --resource-group nocode-rg \
  --server-name nocode-db-server \
  --name nocode_platform
```

#### Step 3: Set up Azure Cache for Redis

```bash
# Create Redis cache
az redis create \
  --resource-group nocode-rg \
  --name nocode-cache \
  --location eastus \
  --sku Basic \
  --vm-size c0
```

#### Step 4: Deploy to Azure Kubernetes Service (AKS)

```bash
# Create AKS cluster
az aks create \
  --resource-group nocode-rg \
  --name nocode-aks \
  --node-count 2 \
  --enable-addons monitoring \
  --generate-ssh-keys

# Get credentials
az aks get-credentials \
  --resource-group nocode-rg \
  --name nocode-aks

# Apply manifests
kubectl apply -f k8s/
```

---

## 🐳 Docker Deployment

### Dockerfile
```dockerfile
# Multi-stage build for production
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
EXPOSE 8000
CMD ["npm", "start"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:13
    environment:
      POSTGRES_DB: nocode_platform
      POSTGRES_USER: nocode
      POSTGRES_PASSWORD: your_secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl

volumes:
  postgres_data:
```

### Deployment Commands
```bash
# Build and start services
docker-compose up -d

# Scale application servers
docker-compose up -d --scale app=3

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

---

## 📊 Monitoring and Observability

### CloudWatch (AWS)
```bash
# Create log groups
aws logs create-log-group --log-group-name /aws/nocode/platform
aws logs create-log-group --log-group-name /aws/nocode/nginx

# Create metrics
aws cloudwatch put-metric-alarm \
  --alarm-name "High CPU" \
  --alarm-description "CPU utilization over 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold
```

### Stackdriver (GCP)
```yaml
# logging-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: fluentd-config
data:
  fluentd.conf: |
    <source>
      @type tail
      path /var/log/containers/*.log
      pos_file /var/log/fluentd-containers.log.pos
      tag kubernetes.*
      format json
    </source>
```

### Application Insights (Azure)
```javascript
// app-insights.js
const { ApplicationInsights } = require('applicationinsights');

const appInsights = new ApplicationInsights({
  connectionString: process.env.APPLICATIONINSIGHTS_CONNECTION_STRING
});

appInsights.start();
```

---

## 🔐 Security Configuration

### SSL/TLS Setup
```bash
# Let's Encrypt (Free SSL)
certbot --nginx -d your-domain.com -d www.your-domain.com

# Custom SSL certificate
openssl req -x509 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout ssl/private.key \
  -out ssl/certificate.crt \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=your-domain.com"
```

### Firewall Rules
```bash
# AWS Security Groups
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxxxxxxx \
  --protocol tcp \
  --port 80 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-id sg-xxxxxxxx \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0

# Azure NSG Rules
az network nsg rule create \
  --resource-group nocode-rg \
  --nsg-name nocode-nsg \
  --name AllowHTTP \
  --priority 1000 \
  --direction Inbound \
  --source-address-prefixes '*' \
  --source-port-ranges '*' \
  --destination-address-prefixes '*' \
  --destination-port-ranges 80 \
  --access Allow \
  --protocol Tcp
```

---

## 📈 Scaling and Performance

### Auto-scaling Configuration
```yaml
# aws-autoscaling.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: nocode-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: nocode-app
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

### Database Optimization
```sql
-- Add indexes for performance
CREATE INDEX CONCURRENTLY idx_projects_team_id ON projects(team_id);
CREATE INDEX CONCURRENTLY idx_components_project_id ON components(project_id);
CREATE INDEX CONCURRENTLY idx_ai_usage_team_id ON ai_usage(team_id);

-- Configure connection pooling
ALTER SYSTEM SET max_connections = 200;
ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements';
SELECT pg_reload_conf();
```

### CDN Configuration
```json
{
  "Comment": "CDN Configuration",
  "Origins": {
    "Quantity": 2,
    "Items": [
      {
        "Id": "Origin1",
        "DomainName": "your-origin.com",
        "CustomOriginConfig": {
          "HTTPPort": 80,
          "HTTPSPort": 443,
          "OriginProtocolPolicy": "https-only"
        }
      }
    ]
  },
  "DefaultCacheBehavior": {
    "ViewerProtocolPolicy": "redirect-to-https",
    "Compress": true,
    "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
  }
}
```

---

## 🚨 Backup and Disaster Recovery

### Database Backups
```bash
# Automated RDS backups
aws rds modify-db-instance \
  --db-instance-identifier nocode-db \
  --backup-retention-period 7 \
  --preferred-backup-window "03:00-04:00"

# Manual backup
aws rds create-db-snapshot \
  --db-instance-identifier nocode-db \
  --db-snapshot-identifier nocode-backup-$(date +%Y%m%d)
```

### Object Storage Backup
```bash
# S3 bucket replication
aws s3api put-bucket-replication \
  --bucket your-bucket \
  --replication-configuration file://replication-config.json

# Cross-region backup
aws s3 sync s3://your-primary-bucket s3://your-backup-bucket \
  --region us-east-1
```

---

## 🔧 Maintenance and Updates

### Zero-Downtime Deployment
```bash
# Blue-green deployment script
#!/bin/bash
NEW_VERSION="v1.2.0"
OLD_VERSION="v1.1.0"

# Deploy new version to staging
./deploy.sh $NEW_VERSION staging

# Test new version
curl -f https://staging.your-domain.com/health || exit 1

# Switch traffic to new version
aws elbv2 modify-listener \
  --listener-arn arn:aws:... \
  --rules '[{"type":"forward","targetGroupArn":"'$NEW_TG_ARN'"}]'

# Keep old version for rollback
sleep 300

# Clean up old version
./cleanup.sh $OLD_VERSION
```

### Health Checks
```bash
# Application health check
curl -f http://localhost:8000/health

# Database connectivity
node -e "
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  pool.query('SELECT 1').then(() => {
    console.log('Database healthy');
    process.exit(0);
  }).catch(err => {
    console.error('Database unhealthy:', err);
    process.exit(1);
  });
"
```

---

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] SSL certificates installed
- [ ] DNS records configured
- [ ] Monitoring dashboards set up
- [ ] Backup strategy implemented
- [ ] Security groups/firewall rules configured

### Post-Deployment
- [ ] Health checks passing
- [ ] Database connections working
- [ ] Redis cache operational
- [ ] AI API integrations tested
- [ ] File uploads working
- [ ] Email notifications configured
- [ ] Analytics tracking active

### Monitoring
- [ ] CPU/Memory utilization
- [ ] Database performance
- [ ] Response times
- [ ] Error rates
- [ ] Disk space
- [ ] Network traffic
- [ ] AI API usage costs

---

## 🆘 Troubleshooting

### Common Issues

**Database Connection Failed**
```bash
# Check database status
psql -h your-db-host -U nocode -d nocode_platform -c "SELECT version();"

# Check connection pool
SELECT * FROM pg_stat_activity WHERE datname = 'nocode_platform';
```

**Redis Connection Failed**
```bash
# Check Redis status
redis-cli -h your-redis-host ping

# Monitor Redis
redis-cli --latency
```

**Application Won't Start**
```bash
# Check logs
docker logs container-id
tail -f /var/log/application.log

# Check environment
env | grep -E "(DB_|REDIS_|JWT_)"
```

**High CPU/Memory Usage**
```bash
# Check process
top -p $(pgrep -f "node.*index")

# Check database queries
SELECT query, calls, total_time, mean_time 
FROM pg_stat_statements 
ORDER BY total_time DESC 
LIMIT 10;
```

---

This deployment guide provides comprehensive instructions for setting up the enterprise no-code AI platform in production environments. Choose the approach that best fits your infrastructure requirements and budget constraints.