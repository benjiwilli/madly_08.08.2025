import { EventEmitter } from 'events';
import os from 'os';
import { performance } from 'perf_hooks';
import { connectionManager } from '../database/ConnectionManager.js';
import { cacheManager } from '../cache/CacheManager.js';

class DatabaseMetrics extends EventEmitter {
  constructor() {
    super();
    this.metrics = {
      connections: {
        active: 0,
        idle: 0,
        waiting: 0,
        total: 0
      },
      queries: {
        total: 0,
        successful: 0,
        failed: 0,
        averageTime: 0,
        slowQueries: []
      },
      performance: {
        readLatency: 0,
        writeLatency: 0,
        connectionTime: 0
      }
    };

    this.slowQueryThreshold = 1000; // 1 second
    this.startMonitoring();
  }

  startMonitoring() {
    setInterval(async () => {
      await this.collectMetrics();
    }, 30000); // Every 30 seconds
  }

  async collectMetrics() {
    try {
      const healthCheck = await connectionManager.healthCheck();
      
      // Update connection metrics
      if (healthCheck.pools) {
        let totalActive = 0, totalIdle = 0, totalWaiting = 0, totalCount = 0;
        
        healthCheck.pools.forEach(pool => {
          if (pool.status === 'healthy') {
            totalActive += pool.totalCount || 0;
            totalIdle += pool.idleCount || 0;
            totalWaiting += pool.waitingCount || 0;
            totalCount += pool.totalCount || 0;
          }
        });

        this.metrics.connections = {
          active: totalActive,
          idle: totalIdle,
          waiting: totalWaiting,
          total: totalCount
        };
      }

      // Update query metrics from connection manager
      const connectionMetrics = connectionManager.getMetrics();
      this.metrics.queries = {
        total: connectionMetrics.queryCount,
        successful: connectionMetrics.queryCount - connectionMetrics.errors,
        failed: connectionMetrics.errors,
        averageTime: connectionMetrics.averageQueryTime
      };

      this.emit('metrics', this.metrics);

    } catch (error) {
      console.error('Database metrics collection error:', error);
    }
  }

  recordSlowQuery(query, duration, params = []) {
    if (duration > this.slowQueryThreshold) {
      const slowQuery = {
        query: query.substring(0, 500), // Truncate long queries
        duration,
        timestamp: new Date().toISOString(),
        paramCount: params.length
      };

      this.metrics.queries.slowQueries.push(slowQuery);
      
      // Keep only last 100 slow queries
      if (this.metrics.queries.slowQueries.length > 100) {
        this.metrics.queries.slowQueries.shift();
      }

      this.emit('slowQuery', slowQuery);
    }
  }

  async healthCheck() {
    try {
      const start = performance.now();
      await connectionManager.healthCheck();
      const duration = performance.now() - start;

      return {
        status: 'healthy',
        responseTime: Math.round(duration),
        metrics: this.metrics
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        metrics: this.metrics
      };
    }
  }
}

class APIMetrics extends EventEmitter {
  constructor() {
    super();
    this.metrics = {
      requests: {
        total: 0,
        successful: 0,
        failed: 0,
        averageTime: 0,
        requestsPerSecond: 0
      },
      endpoints: new Map(),
      statusCodes: new Map(),
      errors: [],
      responseTimeHistogram: {
        p50: 0,
        p95: 0,
        p99: 0
      }
    };

    this.requestTimes = [];
    this.requestTimestamps = [];
    this.maxHistorySize = 10000;
    
    this.startMonitoring();
  }

  startMonitoring() {
    setInterval(() => {
      this.calculateMetrics();
    }, 10000); // Every 10 seconds
  }

  recordRequest(method, path, statusCode, duration, error = null) {
    this.metrics.requests.total++;
    
    if (statusCode >= 200 && statusCode < 400) {
      this.metrics.requests.successful++;
    } else {
      this.metrics.requests.failed++;
    }

    // Record endpoint metrics
    const endpoint = `${method} ${path}`;
    if (!this.metrics.endpoints.has(endpoint)) {
      this.metrics.endpoints.set(endpoint, {
        requests: 0,
        totalTime: 0,
        errors: 0,
        averageTime: 0
      });
    }

    const endpointMetrics = this.metrics.endpoints.get(endpoint);
    endpointMetrics.requests++;
    endpointMetrics.totalTime += duration;
    endpointMetrics.averageTime = endpointMetrics.totalTime / endpointMetrics.requests;

    if (error) {
      endpointMetrics.errors++;
    }

    // Record status code
    const currentCount = this.metrics.statusCodes.get(statusCode) || 0;
    this.metrics.statusCodes.set(statusCode, currentCount + 1);

    // Record response time for histogram
    this.requestTimes.push(duration);
    this.requestTimestamps.push(Date.now());

    // Keep arrays within limits
    if (this.requestTimes.length > this.maxHistorySize) {
      this.requestTimes.shift();
      this.requestTimestamps.shift();
    }

    // Record error details
    if (error) {
      this.metrics.errors.push({
        endpoint,
        statusCode,
        error: error.message,
        timestamp: new Date().toISOString(),
        duration
      });

      // Keep only last 1000 errors
      if (this.metrics.errors.length > 1000) {
        this.metrics.errors.shift();
      }
    }

    this.emit('request', {
      method,
      path,
      statusCode,
      duration,
      error
    });
  }

  calculateMetrics() {
    // Calculate requests per second
    const now = Date.now();
    const oneSecondAgo = now - 1000;
    const recentRequests = this.requestTimestamps.filter(timestamp => timestamp > oneSecondAgo);
    this.metrics.requests.requestsPerSecond = recentRequests.length;

    // Calculate average response time
    if (this.requestTimes.length > 0) {
      const sum = this.requestTimes.reduce((a, b) => a + b, 0);
      this.metrics.requests.averageTime = sum / this.requestTimes.length;

      // Calculate percentiles
      const sorted = [...this.requestTimes].sort((a, b) => a - b);
      const len = sorted.length;
      
      this.metrics.responseTimeHistogram = {
        p50: sorted[Math.floor(len * 0.5)],
        p95: sorted[Math.floor(len * 0.95)],
        p99: sorted[Math.floor(len * 0.99)]
      };
    }

    this.emit('metrics', this.metrics);
  }

  async healthCheck() {
    const errorRate = this.metrics.requests.total > 0 
      ? (this.metrics.requests.failed / this.metrics.requests.total) * 100
      : 0;

    const avgResponseTime = this.metrics.requests.averageTime;

    return {
      status: errorRate < 5 && avgResponseTime < 2000 ? 'healthy' : 'degraded',
      errorRate: errorRate.toFixed(2) + '%',
      averageResponseTime: Math.round(avgResponseTime) + 'ms',
      requestsPerSecond: this.metrics.requests.requestsPerSecond,
      metrics: this.metrics
    };
  }
}

class WorkflowMetrics extends EventEmitter {
  constructor() {
    super();
    this.metrics = {
      instances: {
        active: 0,
        completed: 0,
        failed: 0,
        paused: 0
      },
      steps: {
        total: 0,
        completed: 0,
        failed: 0,
        averageTime: 0
      },
      templates: new Map(),
      bottlenecks: []
    };

    this.startMonitoring();
  }

  startMonitoring() {
    setInterval(async () => {
      await this.collectMetrics();
    }, 60000); // Every minute
  }

  async collectMetrics() {
    try {
      // This would integrate with the workflow service
      // For now, we'll simulate some metrics
      
      this.emit('metrics', this.metrics);

    } catch (error) {
      console.error('Workflow metrics collection error:', error);
    }
  }

  recordWorkflowStart(instanceId, templateId) {
    this.metrics.instances.active++;
    
    if (!this.metrics.templates.has(templateId)) {
      this.metrics.templates.set(templateId, {
        instances: 0,
        completions: 0,
        failures: 0,
        averageTime: 0
      });
    }

    const templateMetrics = this.metrics.templates.get(templateId);
    templateMetrics.instances++;

    this.emit('workflowStart', { instanceId, templateId });
  }

  recordWorkflowCompletion(instanceId, templateId, duration) {
    this.metrics.instances.active--;
    this.metrics.instances.completed++;

    const templateMetrics = this.metrics.templates.get(templateId);
    if (templateMetrics) {
      templateMetrics.completions++;
      templateMetrics.averageTime = 
        (templateMetrics.averageTime * (templateMetrics.completions - 1) + duration) / 
        templateMetrics.completions;
    }

    this.emit('workflowCompletion', { instanceId, templateId, duration });
  }

  recordWorkflowFailure(instanceId, templateId, error) {
    this.metrics.instances.active--;
    this.metrics.instances.failed++;

    const templateMetrics = this.metrics.templates.get(templateId);
    if (templateMetrics) {
      templateMetrics.failures++;
    }

    this.emit('workflowFailure', { instanceId, templateId, error });
  }

  async healthCheck() {
    const totalInstances = this.metrics.instances.active + 
                          this.metrics.instances.completed + 
                          this.metrics.instances.failed;

    const successRate = totalInstances > 0 
      ? (this.metrics.instances.completed / totalInstances) * 100
      : 100;

    return {
      status: successRate > 90 ? 'healthy' : 'degraded',
      successRate: successRate.toFixed(2) + '%',
      activeInstances: this.metrics.instances.active,
      metrics: this.metrics
    };
  }
}

class AIServiceMetrics extends EventEmitter {
  constructor() {
    super();
    this.metrics = {
      requests: {
        total: 0,
        successful: 0,
        failed: 0,
        cached: 0
      },
      providers: new Map(),
      averageResponseTime: 0,
      cacheHitRate: 0
    };

    this.startMonitoring();
  }

  startMonitoring() {
    // AI metrics are primarily collected by the AIOrchestrator
    // This service aggregates and formats them for monitoring
  }

  updateFromOrchestrator(orchestratorMetrics) {
    this.metrics = {
      requests: {
        total: orchestratorMetrics.totalRequests,
        successful: orchestratorMetrics.successfulRequests,
        failed: orchestratorMetrics.failedRequests,
        cached: orchestratorMetrics.cacheHits
      },
      providers: new Map(Object.entries(orchestratorMetrics.providers || {})),
      averageResponseTime: orchestratorMetrics.averageResponseTime,
      cacheHitRate: orchestratorMetrics.totalRequests > 0 
        ? (orchestratorMetrics.cacheHits / orchestratorMetrics.totalRequests) * 100 
        : 0
    };

    this.emit('metrics', this.metrics);
  }

  async healthCheck() {
    const successRate = this.metrics.requests.total > 0 
      ? (this.metrics.requests.successful / this.metrics.requests.total) * 100
      : 100;

    return {
      status: successRate > 95 && this.metrics.averageResponseTime < 10000 ? 'healthy' : 'degraded',
      successRate: successRate.toFixed(2) + '%',
      averageResponseTime: Math.round(this.metrics.averageResponseTime) + 'ms',
      cacheHitRate: this.metrics.cacheHitRate.toFixed(2) + '%',
      metrics: this.metrics
    };
  }
}

class PerformanceMonitor extends EventEmitter {
  constructor() {
    super();
    
    this.database = new DatabaseMetrics();
    this.api = new APIMetrics();
    this.workflow = new WorkflowMetrics();
    this.ai = new AIServiceMetrics();
    
    this.systemMetrics = {
      cpu: {
        usage: 0,
        loadAverage: [0, 0, 0]
      },
      memory: {
        total: 0,
        free: 0,
        used: 0,
        usagePercent: 0,
        heap: {
          used: 0,
          total: 0
        }
      },
      disk: {
        usage: 0,
        free: 0,
        total: 0
      },
      network: {
        inbound: 0,
        outbound: 0
      }
    };

    this.alerts = [];
    this.thresholds = {
      cpu: 80,
      memory: 85,
      disk: 90,
      errorRate: 5,
      responseTime: 2000
    };

    this.setupEventListeners();
    this.startSystemMonitoring();
    this.startAlertMonitoring();
  }

  setupEventListeners() {
    // Listen to metrics from individual components
    this.database.on('metrics', (metrics) => {
      this.emit('databaseMetrics', metrics);
    });

    this.api.on('metrics', (metrics) => {
      this.emit('apiMetrics', metrics);
    });

    this.workflow.on('metrics', (metrics) => {
      this.emit('workflowMetrics', metrics);
    });

    this.ai.on('metrics', (metrics) => {
      this.emit('aiMetrics', metrics);
    });

    // Listen for critical events
    this.database.on('slowQuery', (query) => {
      this.createAlert('slow_query', `Slow query detected: ${query.duration}ms`, query);
    });

    this.api.on('request', (request) => {
      if (request.statusCode >= 500) {
        this.createAlert('server_error', `Server error on ${request.method} ${request.path}`, request);
      }
    });
  }

  startSystemMonitoring() {
    setInterval(() => {
      this.collectSystemMetrics();
    }, 15000); // Every 15 seconds
  }

  collectSystemMetrics() {
    // CPU metrics
    const loadAvg = os.loadavg();
    this.systemMetrics.cpu.loadAverage = loadAvg;
    this.systemMetrics.cpu.usage = (loadAvg[0] / os.cpus().length) * 100;

    // Memory metrics
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    
    this.systemMetrics.memory = {
      total: Math.round(totalMem / 1024 / 1024), // MB
      free: Math.round(freeMem / 1024 / 1024),
      used: Math.round(usedMem / 1024 / 1024),
      usagePercent: (usedMem / totalMem) * 100
    };

    // Process memory
    const memUsage = process.memoryUsage();
    this.systemMetrics.memory.heap = {
      used: Math.round(memUsage.heapUsed / 1024 / 1024),
      total: Math.round(memUsage.heapTotal / 1024 / 1024)
    };

    this.emit('systemMetrics', this.systemMetrics);
  }

  startAlertMonitoring() {
    setInterval(() => {
      this.checkThresholds();
    }, 30000); // Every 30 seconds
  }

  checkThresholds() {
    // CPU threshold check
    if (this.systemMetrics.cpu.usage > this.thresholds.cpu) {
      this.createAlert('high_cpu', `CPU usage is ${this.systemMetrics.cpu.usage.toFixed(2)}%`, {
        usage: this.systemMetrics.cpu.usage,
        threshold: this.thresholds.cpu
      });
    }

    // Memory threshold check
    if (this.systemMetrics.memory.usagePercent > this.thresholds.memory) {
      this.createAlert('high_memory', `Memory usage is ${this.systemMetrics.memory.usagePercent.toFixed(2)}%`, {
        usage: this.systemMetrics.memory.usagePercent,
        threshold: this.thresholds.memory
      });
    }

    // API error rate check
    const apiMetrics = this.api.metrics;
    if (apiMetrics.requests.total > 0) {
      const errorRate = (apiMetrics.requests.failed / apiMetrics.requests.total) * 100;
      if (errorRate > this.thresholds.errorRate) {
        this.createAlert('high_error_rate', `API error rate is ${errorRate.toFixed(2)}%`, {
          errorRate,
          threshold: this.thresholds.errorRate
        });
      }
    }

    // Response time check
    if (apiMetrics.requests.averageTime > this.thresholds.responseTime) {
      this.createAlert('slow_response', `Average response time is ${Math.round(apiMetrics.requests.averageTime)}ms`, {
        responseTime: apiMetrics.requests.averageTime,
        threshold: this.thresholds.responseTime
      });
    }
  }

  createAlert(type, message, details = {}) {
    const alert = {
      id: crypto.randomUUID(),
      type,
      message,
      details,
      timestamp: new Date().toISOString(),
      severity: this.getAlertSeverity(type),
      acknowledged: false
    };

    this.alerts.unshift(alert);

    // Keep only last 1000 alerts
    if (this.alerts.length > 1000) {
      this.alerts.pop();
    }

    this.emit('alert', alert);

    // Log critical alerts
    if (alert.severity === 'critical') {
      console.error(`🚨 CRITICAL ALERT: ${message}`, details);
    } else if (alert.severity === 'warning') {
      console.warn(`⚠️ WARNING: ${message}`, details);
    }

    return alert;
  }

  getAlertSeverity(type) {
    const criticalTypes = ['server_error', 'high_memory', 'database_down'];
    const warningTypes = ['slow_query', 'high_cpu', 'slow_response'];
    
    if (criticalTypes.includes(type)) return 'critical';
    if (warningTypes.includes(type)) return 'warning';
    return 'info';
  }

  acknowledgeAlert(alertId) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedAt = new Date().toISOString();
      this.emit('alertAcknowledged', alert);
    }
  }

  async getHealthStatus() {
    const [dbHealth, apiHealth, workflowHealth, aiHealth] = await Promise.allSettled([
      this.database.healthCheck(),
      this.api.healthCheck(),
      this.workflow.healthCheck(),
      this.ai.healthCheck()
    ]);

    const componentHealth = {
      database: dbHealth.status === 'fulfilled' ? dbHealth.value : { status: 'error', error: dbHealth.reason.message },
      api: apiHealth.status === 'fulfilled' ? apiHealth.value : { status: 'error', error: apiHealth.reason.message },
      workflow: workflowHealth.status === 'fulfilled' ? workflowHealth.value : { status: 'error', error: workflowHealth.reason.message },
      ai: aiHealth.status === 'fulfilled' ? aiHealth.value : { status: 'error', error: aiHealth.reason.message }
    };

    // Determine overall system health
    const healthStatuses = Object.values(componentHealth).map(h => h.status);
    const overallStatus = healthStatuses.every(s => s === 'healthy') ? 'healthy' :
                         healthStatuses.some(s => s === 'error') ? 'critical' : 'degraded';

    return {
      overall: overallStatus,
      components: componentHealth,
      system: this.systemMetrics,
      alerts: {
        total: this.alerts.length,
        unacknowledged: this.alerts.filter(a => !a.acknowledged).length,
        critical: this.alerts.filter(a => a.severity === 'critical' && !a.acknowledged).length
      },
      timestamp: new Date().toISOString()
    };
  }

  getMetricsSummary() {
    return {
      database: this.database.metrics,
      api: this.api.metrics,
      workflow: this.workflow.metrics,
      ai: this.ai.metrics,
      system: this.systemMetrics,
      timestamp: new Date().toISOString()
    };
  }

  // Middleware for Express apps
  createMiddleware() {
    return (req, res, next) => {
      const start = performance.now();
      
      res.on('finish', () => {
        const duration = performance.now() - start;
        const error = res.statusCode >= 400 ? new Error(`HTTP ${res.statusCode}`) : null;
        
        this.api.recordRequest(
          req.method,
          req.route?.path || req.path,
          res.statusCode,
          duration,
          error
        );
      });

      next();
    };
  }

  // Integration with AI Orchestrator
  integrateAIOrchestrator(aiOrchestrator) {
    aiOrchestrator.on('metrics', (metrics) => {
      this.ai.updateFromOrchestrator(metrics);
    });

    aiOrchestrator.on('requestFailed', (event) => {
      this.createAlert('ai_request_failed', `AI request failed: ${event.error}`, event);
    });
  }
}

// Global performance metrics instance
export const performanceMetrics = {
  database: new DatabaseMetrics(),
  api: new APIMetrics(),
  workflow: new WorkflowMetrics(),
  ai: new AIServiceMetrics()
};

export default PerformanceMonitor;