# Ketivee Drive - Deployment Guide

## Local Development Setup

### Prerequisites
- Bun runtime (https://bun.sh)
- ScyllaDB or Docker

### Quick Start with Docker Compose

```bash
# Clone or navigate to the project
cd ketivee_drive

# Start ScyllaDB and the app
docker-compose up -d

# Application will be available at http://localhost:3000
```

### Manual Setup

1. **Install Dependencies**
   ```bash
   bun install
   ```

2. **Start ScyllaDB**
   ```bash
   docker run -d -p 9042:9042 scylladb/scylla
   ```

3. **Configure Environment**
   ```bash
   cp .env.local.example .env.local
   ```

4. **Run Development Server**
   ```bash
   bun run dev
   ```

5. **Access Application**
   Open http://localhost:3000 in your browser

## Production Deployment

### Using Docker

1. **Build Docker Image**
   ```bash
   docker build -t ketivee-drive:latest .
   ```

2. **Run Container**
   ```bash
   docker run -p 3000:3000 \
     -e SCYLLADB_HOSTS=scylladb-host:9042 \
     -e SCYLLADB_USER=cassandra \
     -e SCYLLADB_PASSWORD=your-password \
     ketivee-drive:latest
   ```

### Using Vercel/Netlify

1. **Connect GitHub Repository**
   - Push code to GitHub
   - Connect to Vercel/Netlify

2. **Set Environment Variables**
   ```
   SCYLLADB_HOSTS=your-scylladb-host:9042
   SCYLLADB_USER=cassandra
   SCYLLADB_PASSWORD=your-password
   ```

3. **Deploy**
   ```bash
   vercel deploy
   # or
   netlify deploy
   ```

### AWS Deployment

1. **Using ECS (Elastic Container Service)**
   ```bash
   # Build and push to ECR
   aws ecr create-repository --repository-name ketivee-drive
   docker build -t ketivee-drive:latest .
   docker tag ketivee-drive:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ketivee-drive:latest
   docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ketivee-drive:latest
   ```

2. **Using Elastic Beanstalk**
   ```bash
   eb init -p node.js-20 ketivee-drive
   eb create ketivee-drive-env
   eb deploy
   ```

### Google Cloud Platform

1. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy ketivee-drive \
     --source . \
     --platform managed \
     --region us-central1 \
     --set-env-vars SCYLLADB_HOSTS=your-scylladb-host:9042
   ```

### Azure Deployment

1. **Using App Service**
   ```bash
   az webapp create --resource-group myGroup --plan myPlan --name ketivee-drive
   az webapp config appsettings set --name ketivee-drive \
     --settings SCYLLADB_HOSTS=your-scylladb-host:9042
   ```

## Database Management

### ScyllaDB Setup

1. **Cloud Hosted (DataStax Astra)**
   - Create Astra account at https://astra.datastax.com
   - Connect with your credentials

2. **On-Premises**
   ```bash
   # Install ScyllaDB
   curl -sSf https://downloads.scylladb.com/install.sh | bash
   
   # Start service
   sudo systemctl start scylla-server
   ```

3. **Database Backup**
   ```bash
   # Create backup
   nodetool snapshot
   
   # Restore backup
   nodetool restore
   ```

## Performance Optimization

### Recommended Settings

1. **Increase Node Resources**
   - CPU: Minimum 4 cores
   - Memory: Minimum 8GB
   - Storage: Based on expected data size (10GB min)

2. **ScyllaDB Tuning**
   ```yaml
   # scylla.yaml
   num_tokens: 256
   commitlog_sync: periodic
   commitlog_sync_period_ms: 10000
   ```

3. **Next.js Optimization**
   ```bash
   # Enable compression
   bun run build --experimental-edge
   ```

## Monitoring & Logging

### Application Logs
```bash
# Docker
docker logs -f ketivee-drive

# Local
bun run dev # Enable debug mode
```

### Database Monitoring
```bash
# Connect to ScyllaDB
cqlsh hostname

# Check cluster status
nodetool status

# View metrics
nodetool ring
```

## Scaling

### Horizontal Scaling

1. **Multiple App Instances**
   ```bash
   # Use load balancer (Nginx, HAProxy)
   # Scale instances behind load balancer
   ```

2. **Database Sharding**
   ```bash
   # ScyllaDB replication factor
   # Adjust replication_factor in CREATE KEYSPACE
   ```

### Vertical Scaling
- Increase instance size
- Add more CPU/Memory
- Increase disk storage

## Security Checklist

- [ ] Enable HTTPS/SSL
- [ ] Set up firewall rules
- [ ] Use environment variables for secrets
- [ ] Enable database authentication
- [ ] Set up API rate limiting
- [ ] Regular security updates
- [ ] Database encryption at rest
- [ ] Network isolation

## Backup & Recovery

```bash
# Daily backup (using cron)
0 2 * * * /path/to/backup-script.sh

# Restore from backup
docker run -v backup:/backup -e BACKUP_PATH=/backup ketivee-drive:latest
```

## Support & Resources

- Documentation: See README_SETUP.md
- Issues: https://github.com/ketivee/ketivee-drive/issues
- ScyllaDB Docs: https://docs.scylladb.com
- Next.js Docs: https://nextjs.org/docs
