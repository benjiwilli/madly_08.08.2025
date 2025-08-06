#!/usr/bin/env node

import ClusterManager from '../src/infrastructure/scaling/ClusterManager.js';
import { MadLabServer } from '../api/server.js';
import { aiOrchestrator } from '../src/infrastructure/ai/AIOrchestrator.js';
import PerformanceMonitor from '../src/infrastructure/monitoring/PerformanceMonitor.js';

// Configuration
const config = {
  workers: process.env.CLUSTER_WORKERS || undefined, // Auto-detect if not specified
  respawn: process.env.CLUSTER_RESPAWN !== 'false',
  maxRestarts: parseInt(process.env.CLUSTER_MAX_RESTARTS) || 10,
  restartWindow: parseInt(process.env.CLUSTER_RESTART_WINDOW) || 60000,
  gracefulTimeout: parseInt(process.env.CLUSTER_GRACEFUL_TIMEOUT) || 30000
};

console.log('🚀 Starting MadLab Cluster Manager...');
console.log('📊 Configuration:', config);

// Server factory function
function createMadLabServer() {
  const server = new MadLabServer();
  
  // Initialize performance monitoring
  const performanceMonitor = new PerformanceMonitor();
  
  // Integrate AI Orchestrator with monitoring
  performanceMonitor.integrateAIOrchestrator(aiOrchestrator);
  
  // Add performance monitoring middleware
  server.app.use('/api/', performanceMonitor.createMiddleware());
  
  // Health and monitoring endpoints
  server.app.get('/health/deep', async (req, res) => {
    try {
      const healthStatus = await performanceMonitor.getHealthStatus();
      const statusCode = healthStatus.overall === 'healthy' ? 200 :
                        healthStatus.overall === 'degraded' ? 200 : 503;
      
      res.status(statusCode).json({
        ...healthStatus,
        cluster: {
          workerId: process.env.CLUSTER_WORKER_ID || 'unknown',
          workerPid: process.pid,
          isMaster: false,
          uptime: process.uptime()
        }
      });
    } catch (error) {
      res.status(503).json({
        overall: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  });

  server.app.get('/metrics', async (req, res) => {
    try {
      const metrics = performanceMonitor.getMetricsSummary();
      res.json({
        ...metrics,
        cluster: {
          workerId: process.env.CLUSTER_WORKER_ID || 'unknown',
          workerPid: process.pid
        }
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to retrieve metrics',
        message: error.message
      });
    }
  });

  server.app.get('/ai/status', (req, res) => {
    try {
      const aiStatus = aiOrchestrator.getStatus();
      res.json(aiStatus);
    } catch (error) {
      res.status(500).json({
        error: 'Failed to retrieve AI status',
        message: error.message
      });
    }
  });

  // Start server
  server.start().catch(error => {
    console.error('Failed to start MadLab server:', error);
    process.exit(1);
  });

  return server;
}

// Start cluster
const clusterManager = ClusterManager.start(createMadLabServer, config);

// Master process event handlers
if (clusterManager.isMaster) {
  console.log('🎯 Master process started, managing worker cluster');

  // Log cluster events
  clusterManager.on('workerOnline', (worker) => {
    console.log(`✅ Worker ${worker.process.pid} is online`);
  });

  clusterManager.on('workerDisconnect', (worker) => {
    console.log(`🔌 Worker ${worker.process.pid} disconnected`);
  });

  clusterManager.on('scaleUp', (event) => {
    console.log(`📈 Scaled up by ${event.count} workers at ${event.timestamp}`);
  });

  clusterManager.on('scaleDown', (event) => {
    console.log(`📉 Scaled down by ${event.count} workers at ${event.timestamp}`);
  });

  clusterManager.on('memoryPressure', (metrics) => {
    console.warn(`💾 Memory pressure detected: ${metrics.memory.usagePercent}%`);
  });

  clusterManager.on('healthCheck', (status) => {
    const message = `🏥 Health check: ${status.activeWorkers}/${status.expectedWorkers} workers active`;
    if (status.activeWorkers < status.expectedWorkers) {
      console.warn(message);
    } else {
      console.log(message);
    }
  });

  clusterManager.on('loadMetrics', (metrics) => {
    if (metrics.loadAverage.normalized > 0.8) {
      console.warn(`⚡ High load: ${metrics.loadAverage.normalized.toFixed(2)} (normalized)`);
    }
    
    if (metrics.memory.usagePercent > 85) {
      console.warn(`💾 High memory usage: ${metrics.memory.usagePercent.toFixed(2)}%`);
    }
  });

  // Periodic status logging
  setInterval(() => {
    const status = clusterManager.getStatus();
    console.log(`📊 Cluster Status: ${status.workers.active}/${status.workers.expected} workers, uptime: ${Math.round(status.uptime)}s`);
  }, 60000); // Every minute

  // API to get cluster status (for external monitoring)
  process.on('SIGUSR1', () => {
    const status = clusterManager.getStatus();
    console.log('📋 Cluster Status Report:', JSON.stringify(status, null, 2));
  });

} else {
  // Worker process
  console.log(`👷 Worker ${process.pid} initialized`);
  
  // Worker-specific monitoring
  let requestCount = 0;
  const startTime = Date.now();
  
  setInterval(() => {
    const memUsage = process.memoryUsage();
    const uptime = Date.now() - startTime;
    
    console.log(`📈 Worker ${process.pid} stats: ` +
               `Requests: ${requestCount}, ` +
               `Heap: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB, ` +
               `Uptime: ${Math.round(uptime / 1000)}s`);
  }, 300000); // Every 5 minutes
  
  // Request counter middleware
  if (global.server && global.server.app) {
    global.server.app.use((req, res, next) => {
      requestCount++;
      next();
    });
  }
}

// Graceful shutdown for both master and workers
process.on('SIGTERM', () => {
  console.log(`📴 Process ${process.pid} received SIGTERM, shutting down gracefully...`);
});

process.on('SIGINT', () => {
  console.log(`📴 Process ${process.pid} received SIGINT, shutting down gracefully...`);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error(`💥 Uncaught Exception in process ${process.pid}:`, error);
  
  // In production, we might want to restart the worker
  if (process.env.NODE_ENV === 'production') {
    console.error('🔄 Exiting process for restart...');
    process.exit(1);
  }
});

process.on('unhandledRejection', (reason, promise) => {
  console.error(`💥 Unhandled Rejection in process ${process.pid}:`, reason);
  
  // In production, we might want to restart the worker
  if (process.env.NODE_ENV === 'production') {
    console.error('🔄 Exiting process for restart...');
    process.exit(1);
  }
});

console.log(`✅ Cluster manager initialization complete for process ${process.pid}`);