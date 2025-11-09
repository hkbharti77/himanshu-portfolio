# Docker Setup Guide

This guide explains how to build and run the DSign Contact Backend API using Docker.

## Prerequisites

- Docker installed on your system
- Docker Compose (optional, but recommended)

## Quick Start

### 1. Build the Docker Image

```bash
cd backend
docker build -t dsign-backend .
```

### 2. Run the Container

```bash
docker run -d \
  --name dsign-backend \
  -p 5000:5000 \
  --env-file .env \
  dsign-backend
```

### 3. Using Docker Compose (Recommended)

```bash
cd backend
docker-compose up -d
```

## Environment Variables

Create a `.env` file in the `backend` directory with all required environment variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Frontend URL
FRONTEND_URL=http://localhost:3000

# SMTP Configuration
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USE_TLS=true
SENDER_EMAIL=your-email@gmail.com
ADMIN_EMAIL=your-email@gmail.com

# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dsign-contacts

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=30d

# Optional
SEND_CONFIRMATION_EMAIL=true
```

## Docker Commands

### Build Image
```bash
docker build -t dsign-backend .
```

### Run Container
```bash
docker run -d \
  --name dsign-backend \
  -p 5000:5000 \
  --env-file .env \
  dsign-backend
```

### View Logs
```bash
docker logs dsign-backend
docker logs -f dsign-backend  # Follow logs
```

### Stop Container
```bash
docker stop dsign-backend
```

### Start Container
```bash
docker start dsign-backend
```

### Remove Container
```bash
docker rm dsign-backend
```

### Remove Image
```bash
docker rmi dsign-backend
```

## Docker Compose Commands

### Start Services
```bash
docker-compose up -d
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs -f
```

### Rebuild and Start
```bash
docker-compose up -d --build
```

### Stop and Remove
```bash
docker-compose down -v
```

## Production Deployment

### 1. Build for Production

```bash
docker build -t dsign-backend:latest .
```

### 2. Tag for Registry (if using Docker Hub or other registry)

```bash
docker tag dsign-backend:latest yourusername/dsign-backend:latest
```

### 3. Push to Registry

```bash
docker push yourusername/dsign-backend:latest
```

### 4. Pull and Run on Server

```bash
docker pull yourusername/dsign-backend:latest
docker run -d \
  --name dsign-backend \
  -p 5000:5000 \
  --env-file .env \
  --restart unless-stopped \
  yourusername/dsign-backend:latest
```

## Health Check

The container includes a health check that monitors the `/health` endpoint:

```bash
# Check container health
docker ps
# Look for "healthy" status

# Inspect health check
docker inspect dsign-backend | grep -A 10 Health
```

## Troubleshooting

### Container Won't Start

1. Check logs:
   ```bash
   docker logs dsign-backend
   ```

2. Verify environment variables:
   ```bash
   docker exec dsign-backend env
   ```

3. Check if port is already in use:
   ```bash
   netstat -an | grep 5000
   ```

### Connection Issues

1. Verify MongoDB connection:
   - Check `MONGODB_URI` in `.env`
   - Ensure MongoDB is accessible from container

2. Verify SMTP settings:
   - Check SMTP credentials
   - Test email service

### Permission Issues

The Dockerfile creates a non-root user for security. If you encounter permission issues:

```bash
# Check container user
docker exec dsign-backend whoami

# Should show: nodejs
```

## Multi-Stage Build (Optional)

For smaller image size, you can use a multi-stage build:

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm prune --production

# Production stage
FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app .
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001
RUN chown -R nodejs:nodejs /app
USER nodejs
EXPOSE 5000
CMD ["node", "server.js"]
```

## Security Best Practices

1. **Never commit `.env` files** - Use environment variables or secrets management
2. **Use non-root user** - Already implemented in Dockerfile
3. **Keep images updated** - Regularly update base image
4. **Scan for vulnerabilities**:
   ```bash
   docker scan dsign-backend
   ```
5. **Use secrets management** in production (Docker Secrets, Kubernetes Secrets, etc.)

## Docker Compose with MongoDB (Optional)

If you want to run MongoDB in Docker as well:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7
    container_name: dsign-mongodb
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_DATABASE=dsign-contacts
    volumes:
      - mongodb-data:/data/db
    networks:
      - dsign-network

  backend:
    # ... existing backend config ...
    depends_on:
      - mongodb
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/dsign-contacts

volumes:
  mongodb-data:

networks:
  dsign-network:
    driver: bridge
```

## Next Steps

1. Set up your `.env` file with all required variables
2. Build the Docker image
3. Run the container
4. Test the API at `http://localhost:5000/health`
5. Access Swagger docs at `http://localhost:5000/api-docs`

