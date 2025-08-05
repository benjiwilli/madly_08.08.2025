# CPP DealLab - Production Deployment Guide

## Overview
This guide covers deploying CPP DealLab to production environments using various platforms and services.

## Prerequisites
- Node.js 18+ installed on deployment server
- Supabase project configured
- Domain name (optional but recommended)
- SSL certificate (recommended)

## Deployment Options

### Option 1: Vercel (Recommended)

#### Setup
1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Configure Environment Variables**
   Create a `.env.production` file:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   VITE_APP_ENV=production
   VITE_APP_NAME=CPP DealLab
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Set Environment Variables in Vercel Dashboard**
   - Go to your project settings
   - Add all environment variables from `.env.production`

#### Benefits
- Automatic HTTPS
- Global CDN
- Automatic deployments from Git
- Built-in analytics

### Option 2: Netlify

#### Setup
1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Drag and drop the `dist` folder to Netlify
   - Or use Netlify CLI:
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod --dir=dist
   ```

3. **Configure Environment Variables**
   - Go to Site settings > Environment variables
   - Add all production environment variables

### Option 3: AWS S3 + CloudFront

#### Setup
1. **Install AWS CLI and configure credentials**

2. **Create S3 bucket**
   ```bash
   aws s3 mb s3://your-cpp-deallab-bucket
   ```

3. **Build and upload**
   ```bash
   npm run build
   aws s3 sync dist/ s3://your-cpp-deallab-bucket --delete
   ```

4. **Configure CloudFront distribution**
   - Create CloudFront distribution
   - Set S3 bucket as origin
   - Configure custom domain and SSL certificate

### Option 4: Docker Deployment

#### Create Dockerfile
```dockerfile
# Use Node.js 18 Alpine image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Install serve to run the application
RUN npm install -g serve

# Expose port
EXPOSE 3000

# Start the application
CMD ["serve", "-s", "dist", "-l", "3000"]
```

#### Build and Run
```bash
# Build Docker image
docker build -t cpp-deallab .

# Run container
docker run -p 3000:3000 \
  -e VITE_SUPABASE_URL=https://your-project.supabase.co \
  -e VITE_SUPABASE_ANON_KEY=your-anon-key \
  cpp-deallab
```

### Option 5: Traditional Server

#### Setup
1. **Upload files to server**
   ```bash
   scp -r dist/* user@your-server:/var/www/cpp-deallab/
   ```

2. **Configure Nginx**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       root /var/www/cpp-deallab;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       # Security headers
       add_header X-Frame-Options "SAMEORIGIN" always;
       add_header X-XSS-Protection "1; mode=block" always;
       add_header X-Content-Type-Options "nosniff" always;
       add_header Referrer-Policy "no-referrer-when-downgrade" always;
       add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
   }
   ```

3. **Configure SSL with Let's Encrypt**
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

## Environment Configuration

### Production Environment Variables
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Application Configuration
VITE_APP_NAME=CPP DealLab
VITE_APP_VERSION=1.0.0
VITE_APP_ENV=production

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_COLLABORATION=true
VITE_ENABLE_FILE_UPLOAD=true

# Monitoring
VITE_SENTRY_DSN=your-sentry-dsn
VITE_GOOGLE_ANALYTICS_ID=your-ga-id
```

### Supabase Production Setup
1. **Create production project**
   - Use Supabase dashboard to create new project
   - Choose appropriate region
   - Set up production database

2. **Run migrations**
   ```bash
   npx supabase db push
   ```

3. **Configure Row Level Security (RLS)**
   - Enable RLS on all tables
   - Create appropriate policies
   - Test security rules

4. **Set up backups**
   - Configure automated backups
   - Test restore procedures

## Security Considerations

### Environment Variables
- Never commit `.env` files to version control
- Use secure environment variable management
- Rotate keys regularly

### CORS Configuration
```javascript
// In Supabase dashboard
// Settings > API > CORS
// Add your production domain
```

### Content Security Policy
```html
<!-- Add to index.html -->
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline' 'unsafe-eval' https://your-supabase-project.supabase.co;
               style-src 'self' 'unsafe-inline';
               img-src 'self' data: https:;
               connect-src 'self' https://your-supabase-project.supabase.co;">
```

### Rate Limiting
- Implement rate limiting on API endpoints
- Use Supabase's built-in rate limiting
- Monitor for abuse

## Monitoring and Analytics

### Error Tracking
```javascript
// Add Sentry for error tracking
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.VITE_APP_ENV,
});
```

### Performance Monitoring
- Use Vercel Analytics or similar
- Monitor Core Web Vitals
- Set up alerts for performance issues

### Database Monitoring
- Monitor Supabase dashboard
- Set up alerts for high usage
- Track query performance

## Backup and Recovery

### Database Backups
- Supabase provides automatic backups
- Test restore procedures regularly
- Keep backup copies in multiple locations

### Application Backups
- Version control for code
- Backup configuration files
- Document deployment procedures

## Scaling Considerations

### Horizontal Scaling
- Use CDN for static assets
- Implement caching strategies
- Consider serverless functions for heavy computations

### Database Scaling
- Monitor Supabase usage
- Optimize queries
- Consider read replicas for heavy read workloads

## Maintenance

### Regular Updates
- Keep dependencies updated
- Monitor security advisories
- Test updates in staging environment

### Performance Optimization
- Implement code splitting
- Optimize bundle size
- Use lazy loading for components

### Security Audits
- Regular security scans
- Dependency vulnerability checks
- Penetration testing

## Troubleshooting

### Common Issues

**Build Failures**
- Check Node.js version compatibility
- Verify all dependencies are installed
- Check for missing environment variables

**Runtime Errors**
- Check browser console for errors
- Verify Supabase connection
- Check environment variable configuration

**Performance Issues**
- Monitor bundle size
- Implement code splitting
- Optimize images and assets

## Support

For deployment issues:
- Check platform-specific documentation
- Review error logs
- Contact platform support
- Create issue in repository

## Cost Optimization

### Vercel
- Free tier available
- Pay-per-use pricing
- Automatic scaling

### Supabase
- Free tier available
- Pay-per-use pricing
- Predictable costs

### AWS
- Use reserved instances for predictable workloads
- Implement auto-scaling
- Monitor usage and costs