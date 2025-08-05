# Deployment Guide

## Prerequisites

- Node.js 18+ and npm
- MongoDB database (local or Atlas)
- Domain name (for production)
- SSL certificate (for production)

## Environment Setup

### Development

1. **Backend Environment Variables**

   ```bash
   cd backend
   cp .env.example .env
   ```

   Update `.env` with your configuration:

   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/kanbanflow
   JWT_SECRET=your-development-secret
   FRONTEND_URL=http://localhost:4200
   ```

2. **Frontend Environment**
   ```bash
   cd frontend
   # Update src/environments/environment.ts
   ```

### Production

#### Option 1: Heroku Deployment

1. **Backend (Heroku)**

   ```bash
   cd backend

   # Create Heroku app
   heroku create kanbanflow-api

   # Set environment variables
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your-production-secret
   heroku config:set MONGODB_URI=your-mongodb-atlas-connection-string
   heroku config:set FRONTEND_URL=https://your-frontend-domain.com

   # Deploy
   git push heroku main
   ```

2. **Frontend (Netlify/Vercel)**

   ```bash
   cd frontend

   # Build for production
   npm run build

   # Deploy dist folder to Netlify or Vercel
   # Update environment.prod.ts with production API URL
   ```

#### Option 2: AWS Deployment

1. **Backend (AWS Elastic Beanstalk)**

   ```bash
   # Install EB CLI
   pip install awsebcli

   cd backend
   eb init
   eb create kanbanflow-api
   eb deploy
   ```

2. **Frontend (AWS S3 + CloudFront)**

   ```bash
   cd frontend
   ng build --prod

   # Upload dist folder to S3
   aws s3 sync dist/ s3://your-bucket-name --delete

   # Configure CloudFront distribution
   ```

#### Option 3: DigitalOcean App Platform

1. **Create App**

   - Connect GitHub repository
   - Configure build and run commands
   - Set environment variables

2. **Build Commands**

   ```yaml
   # Backend
   build_command: npm install
   run_command: npm start

   # Frontend
   build_command: npm install && npm run build
   output_dir: dist/kanbanflow-frontend
   ```

## Docker Deployment

### Development with Docker Compose

```yaml
# docker-compose.yml
version: "3.8"
services:
  mongodb:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      MONGO_INITDB_DATABASE: kanbanflow

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - MONGODB_URI=mongodb://mongodb:27017/kanbanflow
      - JWT_SECRET=development-secret
      - FRONTEND_URL=http://localhost:4200
    depends_on:
      - mongodb
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build: ./frontend
    ports:
      - "4200:4200"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    command: ng serve --host 0.0.0.0

volumes:
  mongodb_data:
```

### Backend Dockerfile

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

USER node

CMD ["npm", "start"]
```

### Frontend Dockerfile

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist/kanbanflow-frontend /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
```

## Production Checklist

### Security

- [ ] Use HTTPS for all connections
- [ ] Set secure JWT secret (64+ random characters)
- [ ] Enable CORS only for your frontend domain
- [ ] Set up rate limiting
- [ ] Use environment variables for all secrets
- [ ] Enable helmet security headers
- [ ] Validate and sanitize all inputs

### Performance

- [ ] Enable gzip compression
- [ ] Use CDN for static assets
- [ ] Optimize bundle sizes
- [ ] Enable browser caching
- [ ] Monitor database performance
- [ ] Set up application monitoring

### Monitoring

- [ ] Set up error tracking (Sentry)
- [ ] Configure logging (Winston/Bunyan)
- [ ] Monitor uptime
- [ ] Set up performance monitoring
- [ ] Configure alerts

### Database

- [ ] Use MongoDB Atlas for production
- [ ] Set up automated backups
- [ ] Configure replica sets
- [ ] Monitor database metrics
- [ ] Set up database connection pooling

## Environment Variables Reference

### Backend

```env
# Server
PORT=3000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/kanbanflow

# JWT
JWT_SECRET=your-super-secure-secret-key
JWT_EXPIRES_IN=7d

# CORS
FRONTEND_URL=https://your-domain.com

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend

```typescript
// environment.prod.ts
export const environment = {
  production: true,
  apiUrl: "https://api.your-domain.com",
  socketUrl: "https://api.your-domain.com",
  maxFileSize: 10485760,
};
```

## SSL Certificate Setup

### Let's Encrypt (Free)

```bash
# Install certbot
sudo apt install certbot

# Get certificate
sudo certbot certonly --standalone -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### CloudFlare (Recommended)

1. Add domain to CloudFlare
2. Update nameservers
3. Enable "Full (strict)" SSL mode
4. Configure origin certificates

## Monitoring Setup

### Basic Health Check Endpoint

```javascript
// backend/routes/health.js
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});
```

### Uptime Monitoring

- UptimeRobot (free)
- Pingdom
- AWS CloudWatch
- Google Cloud Monitoring
