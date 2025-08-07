import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { connectionManager } from '../src/infrastructure/database/ConnectionManager.js';
import { cacheManager } from '../src/infrastructure/cache/CacheManager.js';

// Route imports
import dealRouter from './routes/deals.js';
import workflowRouter from './routes/workflows.js';
import analyticsRouter from './routes/analytics.js';
import authRouter from './routes/auth.js';
import medispaRouter from './routes/medispa.js';
import aiRouter from './routes/ai.js';
import healthRouter from './routes/health.js';

// Middleware imports
import { authMiddleware } from './middleware/auth.js';
import { tenantMiddleware } from './middleware/tenant.js';
import { validationMiddleware } from './middleware/validation.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class MadLabServer {
  constructor() {
    this.app = express();
    // Hide Express signature
    this.app.disable('x-powered-by');
    this.port = process.env.PORT || 3001;
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  setupMiddleware() {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "https://api.cerebras.ai"],
        },
      },
    }));

    // CORS configuration
    this.app.use(cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-ID']
    }));

    // Compression
    this.app.use(compression());

    // Rate limiting
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 1000, // Limit each IP to 1000 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use('/api/', limiter);

    // Stricter rate limiting for AI endpoints
    const aiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // Limit AI requests
      message: 'AI request limit exceeded, please try again later.',
    });
    this.app.use('/api/ai/', aiLimiter);

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging
    this.app.use(requestLogger);

    // Custom middleware (auth first, then tenant)
    this.app.use('/api/', authMiddleware);
    this.app.use('/api/', tenantMiddleware);
  }

  setupRoutes() {
    // Health check (no auth required)
    this.app.use('/health', healthRouter);

    // API routes
    this.app.use('/api/auth', authRouter);
    this.app.use('/api/deals', dealRouter);
    this.app.use('/api/workflows', workflowRouter);
    this.app.use('/api/analytics', analyticsRouter);
    this.app.use('/api/medispa', medispaRouter);
    this.app.use('/api/ai', aiRouter);

    // Serve static files in production
    if (process.env.NODE_ENV === 'production') {
      this.app.use(express.static('dist'));
      
      this.app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../dist/index.html'));
      });
    } else {
      // Development proxy to Vite dev server
      this.app.use('/', createProxyMiddleware({
        target: 'http://localhost:3000',
        changeOrigin: true,
        ws: true
      }));
    }
  }

  setupErrorHandling() {
    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.originalUrl} not found`,
        timestamp: new Date().toISOString()
      });
    });

    // Global error handler
    this.app.use(errorHandler);
  }

  async start() {
    try {
      // Initialize database connections
      await this.initializeDatabase();
      
      // Initialize cache
      await this.initializeCache();

      // Start server
      this.server = this.app.listen(this.port, () => {
        console.log(`🚀 MadLab Server running on port ${this.port}`);
        console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🔗 API Base URL: http://localhost:${this.port}/api`);
      });

      // Graceful shutdown
      this.setupGracefulShutdown();

    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  async initializeDatabase() {
    try {
      const healthCheck = await connectionManager.healthCheck();
      console.log('📦 Database connection status:', healthCheck);
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  async initializeCache() {
    try {
      const healthCheck = await cacheManager.healthCheck();
      console.log('🗄️ Cache system status:', healthCheck);
    } catch (error) {
      console.error('Cache initialization failed:', error);
      // Cache failure shouldn't prevent server start
    }
  }

  setupGracefulShutdown() {
    const gracefulShutdown = async (signal) => {
      console.log(`\n🔄 Received ${signal}. Starting graceful shutdown...`);
      
      try {
        // Close HTTP server
        if (this.server) {
          await new Promise((resolve) => {
            this.server.close(resolve);
          });
          console.log('✅ HTTP server closed');
        }

        // Close database connections
        await connectionManager.closeAll();
        console.log('✅ Database connections closed');

        // Close cache connections
        await cacheManager.disconnect();
        console.log('✅ Cache connections closed');

        console.log('✅ Graceful shutdown complete');
        process.exit(0);
      } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  }

  // Development hot reload support
  setupHotReload() {
    if (process.env.NODE_ENV === 'development') {
      const chokidar = require('chokidar');
      
      chokidar.watch('./api/**/*.js').on('change', () => {
        console.log('🔄 API files changed, consider restarting...');
      });
    }
  }
}

// Create and export server instance
const server = new MadLabServer();

// Start server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  server.start().catch(console.error);
}

export default server;
export { MadLabServer };