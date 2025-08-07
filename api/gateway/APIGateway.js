import express from 'express';
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';
import { createProxyMiddleware } from 'http-proxy-middleware';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

class APIGateway {
  constructor() {
    this.app = express();
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD,
    });

    this.services = new Map([
      ['deals', { 
        target: process.env.DEALS_SERVICE_URL || 'http://localhost:3002',
        pathRewrite: { '^/api/deals': '' }
      }],
      ['workflows', { 
        target: process.env.WORKFLOWS_SERVICE_URL || 'http://localhost:3003',
        pathRewrite: { '^/api/workflows': '' }
      }],
      ['analytics', { 
        target: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3004',
        pathRewrite: { '^/api/analytics': '' }
      }],
      ['ai', { 
        target: process.env.AI_SERVICE_URL || 'http://localhost:3005',
        pathRewrite: { '^/api/ai': '' }
      }],
      ['medispa', { 
        target: process.env.MEDISPA_SERVICE_URL || 'http://localhost:3006',
        pathRewrite: { '^/api/medispa': '' }
      }],
      ['notifications', { 
        target: process.env.NOTIFICATIONS_SERVICE_URL || 'http://localhost:3007',
        pathRewrite: { '^/api/notifications': '' }
      }]
    ]);

    this.setupMiddleware();
    this.setupRateLimiting();
    this.setupRouting();
    this.setupHealthChecks();
  }

  setupMiddleware() {
    // Hide framework header
    this.app.disable('x-powered-by');
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Request ID middleware
    this.app.use((req, res, next) => {
      req.requestId = crypto.randomUUID();
      res.setHeader('X-Request-ID', req.requestId);
      next();
    });

    // Request logging
    this.app.use((req, res, next) => {
      const start = Date.now();
      
      res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms [${req.requestId}]`);
        
        // Log to analytics
        this.logRequest(req, res, duration);
      });
      
      next();
    });

    // Authentication middleware
    this.app.use('/api/', this.authMiddleware.bind(this));
  }

  setupRateLimiting() {
    // Global rate limiting
    const globalLimiter = rateLimit({
      store: new RedisStore({
        sendCommand: (...args) => this.redis.call(...args),
      }),
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 1000, // Global limit
      message: 'Too many requests, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => {
        return req.ip;
      }
    });

    this.app.use('/api/', globalLimiter);

    // Tenant-specific rate limiting
    const tenantLimiter = rateLimit({
      store: new RedisStore({
        sendCommand: (...args) => this.redis.call(...args),
      }),
      windowMs: 15 * 60 * 1000,
      max: async (req) => {
        const tenantId = req.headers['x-tenant-id'];
        if (!tenantId) return 100; // Default limit
        
        const limits = await this.getTenantLimits(tenantId);
        return limits.apiCallsPerWindow || 500;
      },
      keyGenerator: (req) => {
        const tenantId = req.headers['x-tenant-id'];
        return `tenant:${tenantId}:${req.ip}`;
      }
    });

    this.app.use('/api/', tenantLimiter);

    // Service-specific rate limiting
    const aiLimiter = rateLimit({
      store: new RedisStore({
        sendCommand: (...args) => this.redis.call(...args),
      }),
      windowMs: 5 * 60 * 1000, // 5 minutes
      max: 50, // AI requests are expensive
      message: 'AI request limit exceeded, please try again later.',
      keyGenerator: (req) => {
        const tenantId = req.headers['x-tenant-id'];
        return `ai:${tenantId}:${req.ip}`;
      }
    });

    this.app.use('/api/ai/', aiLimiter);
  }

  async authMiddleware(req, res, next) {
    try {
      // Skip auth for health checks
      if (req.path.startsWith('/health')) {
        return next();
      }

      // Require configured JWT secret
      if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your-secret-key') {
        console.error('JWT secret not configured. Set JWT_SECRET in the environment.');
        return res.status(500).json({
          error: 'Server Misconfiguration',
          message: 'JWT secret is not configured',
          requestId: req.requestId
        });
      }

      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Missing or invalid authorization header',
          requestId: req.requestId
        });
      }

      const token = authHeader.substring(7);

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        clockTolerance: 5,
        algorithms: ['HS256', 'HS512']
      });
      
      // Get user and tenant info from cache or database
      const userInfo = await this.getUserInfo(decoded.sub);
      
      if (!userInfo || !userInfo.isActive) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid or inactive user',
          requestId: req.requestId
        });
      }

      // Set user context
      req.user = userInfo;
      req.headers['x-user-id'] = userInfo.id;
      req.headers['x-tenant-id'] = userInfo.tenantId;
      req.headers['x-user-role'] = userInfo.role;

      next();
    } catch (error) {
      console.error('Auth middleware error:', error);
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Token verification failed',
        requestId: req.requestId
      });
    }
  }

  setupRouting() {
    // Service routing with load balancing and circuit breaker
    for (const [serviceName, config] of this.services) {
      const proxy = createProxyMiddleware({
        target: config.target,
        changeOrigin: true,
        pathRewrite: config.pathRewrite,
        timeout: 30000,
        proxyTimeout: 30000,
        
        // Add custom headers
        onProxyReq: (proxyReq, req) => {
          proxyReq.setHeader('X-Request-ID', req.requestId);
          proxyReq.setHeader('X-Gateway-Version', '1.0.0');
          proxyReq.setHeader('X-Forwarded-Proto', req.protocol);
          
          if (req.user) {
            proxyReq.setHeader('X-User-Context', JSON.stringify({
              id: req.user.id,
              tenantId: req.user.tenantId,
              role: req.user.role
            }));
          }
        },

        // Handle responses
        onProxyRes: (proxyRes, req, res) => {
          proxyRes.headers['X-Gateway-Service'] = serviceName;
          proxyRes.headers['X-Request-ID'] = req.requestId;
        },

        // Error handling
        onError: (err, req, res) => {
          console.error(`Proxy error for ${serviceName}:`, err);
          
          res.status(502).json({
            error: 'Bad Gateway',
            message: `Service ${serviceName} is currently unavailable`,
            requestId: req.requestId,
            service: serviceName
          });
          
          // Log service error
          this.logServiceError(serviceName, err, req);
        }
      });

      this.app.use(`/api/${serviceName}`, proxy);
    }

    // Fallback route
    this.app.use('/api/*', (req, res) => {
      res.status(404).json({
        error: 'Not Found',
        message: 'API endpoint not found',
        requestId: req.requestId,
        availableServices: Array.from(this.services.keys())
      });
    });
  }

  setupHealthChecks() {
    // Gateway health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        requestId: req.requestId
      });
    });

    // Detailed health check
    this.app.get('/health/detailed', async (req, res) => {
      const checks = await Promise.allSettled([
        this.checkRedisHealth(),
        ...Array.from(this.services.entries()).map(([name, config]) => 
          this.checkServiceHealth(name, config.target)
        )
      ]);

      const redisCheck = checks[0];
      const serviceChecks = checks.slice(1);

      const services = {};
      Array.from(this.services.keys()).forEach((serviceName, index) => {
        const check = serviceChecks[index];
        services[serviceName] = {
          status: check.status === 'fulfilled' ? 'healthy' : 'unhealthy',
          ...(check.status === 'fulfilled' ? check.value : { error: check.reason.message })
        };
      });

      const overallStatus = redisCheck.status === 'fulfilled' && 
                           serviceChecks.every(check => check.status === 'fulfilled') 
                           ? 'healthy' : 'degraded';

      res.json({
        status: overallStatus,
        timestamp: new Date().toISOString(),
        components: {
          redis: redisCheck.status === 'fulfilled' ? 'healthy' : 'unhealthy',
          services
        },
        requestId: req.requestId
      });
    });
  }

  async checkRedisHealth() {
    try {
      await this.redis.ping();
      return { status: 'healthy' };
    } catch (error) {
      throw new Error(`Redis health check failed: ${error.message}`);
    }
  }

  async checkServiceHealth(serviceName, serviceUrl) {
    try {
      const response = await fetch(`${serviceUrl}/health`, {
        method: 'GET',
        timeout: 5000
      });
      
      if (response.ok) {
        return { status: 'healthy', responseTime: response.headers.get('x-response-time') };
      } else {
        throw new Error(`Service returned ${response.status}`);
      }
    } catch (error) {
      throw new Error(`Service health check failed: ${error.message}`);
    }
  }

  async getUserInfo(userId) {
    try {
      // Try cache first
      const cached = await this.redis.get(`user:${userId}`);
      if (cached) {
        return JSON.parse(cached);
      }

      // Fallback to database or external service
      // This would typically call your user service
      return null;
    } catch (error) {
      console.error('Get user info error:', error);
      return null;
    }
  }

  async getTenantLimits(tenantId) {
    try {
      const cached = await this.redis.get(`tenant:limits:${tenantId}`);
      if (cached) {
        return JSON.parse(cached);
      }

      // Default limits
      return {
        apiCallsPerWindow: 500,
        aiCallsPerWindow: 50,
        maxConcurrentConnections: 10
      };
    } catch (error) {
      console.error('Get tenant limits error:', error);
      return { apiCallsPerWindow: 500 };
    }
  }

  async logRequest(req, res, duration) {
    try {
      const logEntry = {
        requestId: req.requestId,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration,
        userAgent: req.headers['user-agent'],
        ip: req.ip,
        userId: req.user?.id,
        tenantId: req.user?.tenantId,
        timestamp: new Date().toISOString()
      };

      // Log to Redis for real-time analytics
      await this.redis.lpush('api:logs', JSON.stringify(logEntry));
      await this.redis.ltrim('api:logs', 0, 9999); // Keep last 10k logs
    } catch (error) {
      console.error('Request logging error:', error);
    }
  }

  async logServiceError(serviceName, error, req) {
    try {
      const errorEntry = {
        service: serviceName,
        error: error.message,
        requestId: req.requestId,
        path: req.path,
        method: req.method,
        userId: req.user?.id,
        tenantId: req.user?.tenantId,
        timestamp: new Date().toISOString()
      };

      await this.redis.lpush('api:errors', JSON.stringify(errorEntry));
      await this.redis.ltrim('api:errors', 0, 999); // Keep last 1k errors
    } catch (logError) {
      console.error('Error logging error:', logError);
    }
  }

  async start(port = 3000) {
    this.server = this.app.listen(port, () => {
      console.log(`🚪 API Gateway running on port ${port}`);
      console.log(`📊 Configured services: ${Array.from(this.services.keys()).join(', ')}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => this.shutdown());
    process.on('SIGINT', () => this.shutdown());
  }

  async shutdown() {
    console.log('🔄 Shutting down API Gateway...');
    
    if (this.server) {
      await new Promise(resolve => this.server.close(resolve));
    }
    
    await this.redis.quit();
    console.log('✅ API Gateway shutdown complete');
    process.exit(0);
  }
}

export default APIGateway;