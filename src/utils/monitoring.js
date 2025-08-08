/**
 * Monitoring and Analytics Utilities
 * Handles error tracking, performance monitoring, and user analytics
 */

// Initialize monitoring services
let sentryInitialized = false;
let analyticsInitialized = false;

// Error tracking with Sentry
export const errorTracking = {
  // Initialize Sentry
  init: (dsn, environment = 'production') => {
    if (typeof window !== 'undefined' && !sentryInitialized) {
      // Import Sentry dynamically to avoid bundle bloat
      import('@sentry/react').then((Sentry) => {
        Sentry.init({
          dsn,
          environment,
          integrations: [
            new Sentry.BrowserTracing({
              tracePropagationTargets: ['localhost', 'madlab.com'],
            }),
            new Sentry.Replay({
              maskAllText: false,
              blockAllMedia: false,
            }),
          ],
          tracesSampleRate: 0.1,
          replaysSessionSampleRate: 0.1,
          replaysOnErrorSampleRate: 1.0,
        });
        
        sentryInitialized = true;
        console.log('Sentry initialized');
      }).catch((error) => {
        console.error('Failed to initialize Sentry:', error);
      });
    }
  },

  // Capture error
  captureError: (error, context = {}) => {
    if (typeof window !== 'undefined' && sentryInitialized) {
      import('@sentry/react').then((Sentry) => {
        Sentry.captureException(error, {
          extra: context,
          tags: {
            component: context.component || 'unknown',
            action: context.action || 'unknown'
          }
        });
      });
    }
    
    // Also log to console in development
    if (import.meta.env.DEV) {
      console.error('Error captured:', error, context);
    }
  },

  // Capture message
  captureMessage: (message, level = 'info', context = {}) => {
    if (typeof window !== 'undefined' && sentryInitialized) {
      import('@sentry/react').then((Sentry) => {
        Sentry.captureMessage(message, {
          level,
          extra: context
        });
      });
    }
    
          if (import.meta.env.DEV) {
        console.log(`[${level.toUpperCase()}] ${message}`, context);
      }
  },

  // Set user context with proper data masking for privacy
  setUser: (user) => {
    if (typeof window !== 'undefined' && sentryInitialized) {
      import('@sentry/react').then((Sentry) => {
        // Mask sensitive data to protect user privacy
        const safeUserData = {
          id: user.id,
          // Hash email for privacy while maintaining uniqueness
          email: user.email ? `${user.email.split('@')[0].substring(0, 3)}***@${user.email.split('@')[1]}` : undefined,
          username: user.username,
          role: user.role
        };
        
        Sentry.setUser(safeUserData);
      });
    }
  },

  // Set tag
  setTag: (key, value) => {
    if (typeof window !== 'undefined' && sentryInitialized) {
      import('@sentry/react').then((Sentry) => {
        Sentry.setTag(key, value);
      });
    }
  }
};

// Performance monitoring
export const performanceMonitoring = {
  // Track page load performance
  trackPageLoad: () => {
    if (typeof window !== 'undefined') {
      window.addEventListener('load', () => {
        const navigation = performance.getEntriesByType('navigation')[0];
        const paint = performance.getEntriesByType('paint');
        
        const metrics = {
          loadTime: navigation.loadEventEnd - navigation.loadEventStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          firstPaint: paint.find(entry => entry.name === 'first-paint')?.startTime,
          firstContentfulPaint: paint.find(entry => entry.name === 'first-contentful-paint')?.startTime,
          url: window.location.href,
          timestamp: Date.now()
        };
        
        // Send to analytics
        analytics.track('page_load_performance', metrics);
        
                  // Log to console in development
          if (import.meta.env.DEV) {
            console.log('Page Load Performance:', metrics);
          }
      });
    }
  },

  // Track component render performance
  trackComponentRender: (componentName) => {
    const start = performance.now();
    
    return () => {
      const duration = performance.now() - start;
      
      analytics.track('component_render', {
        component: componentName,
        duration,
        timestamp: Date.now()
      });
      
              if (import.meta.env.DEV) {
          console.log(`Component [${componentName}] rendered in ${duration.toFixed(2)}ms`);
        }
    };
  },

  // Track API call performance
  trackApiCall: (endpoint, method = 'GET') => {
    const start = performance.now();
    
    return (response, error = null) => {
      const duration = performance.now() - start;
      
      analytics.track('api_call', {
        endpoint,
        method,
        duration,
        success: !error,
        status: response?.status,
        timestamp: Date.now()
      });
      
      if (import.meta.env.DEV) {
        console.log(`API [${method} ${endpoint}] completed in ${duration.toFixed(2)}ms`);
      }
    };
  },

  // Track user interaction performance
  trackInteraction: (action, element = null) => {
    const start = performance.now();
    
    return () => {
      const duration = performance.now() - start;
      
      analytics.track('user_interaction', {
        action,
        element: element?.tagName || 'unknown',
        duration,
        timestamp: Date.now()
      });
      
      if (import.meta.env.DEV) {
        console.log(`Interaction [${action}] completed in ${duration.toFixed(2)}ms`);
      }
    };
  }
};

// User analytics
export const analytics = {
  // Initialize analytics
  init: (trackingId) => {
    if (typeof window !== 'undefined' && !analyticsInitialized) {
      // Google Analytics 4
      window.dataLayer = window.dataLayer || [];
      function gtag(){window.dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', trackingId, {
        page_title: document.title,
        page_location: window.location.href
      });
      
      window.gtag = gtag;
      analyticsInitialized = true;
      console.log('Analytics initialized');
    }
  },

  // Track page view
  trackPageView: (page, title = null) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('config', window.gtag('config', 'GA_MEASUREMENT_ID'), {
        page_title: title || document.title,
        page_location: window.location.href,
        page_path: page
      });
    }
    
    if (import.meta.env.DEV) {
      console.log('Page View:', { page, title });
    }
  },

  // Track custom event
  track: (eventName, parameters = {}) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, {
        ...parameters,
        timestamp: Date.now()
      });
    }
    
    if (import.meta.env.DEV) {
      console.log('Event Tracked:', eventName, parameters);
    }
  },

  // Track user action
  trackAction: (action, category = 'user_action', label = null, value = null) => {
    analytics.track('user_action', {
      action,
      category,
      label,
      value,
      url: window.location.href,
      timestamp: Date.now()
    });
  },

  // Track feature usage
  trackFeatureUsage: (feature, action = 'used') => {
    analytics.track('feature_usage', {
      feature,
      action,
      timestamp: Date.now()
    });
  },

  // Track error
  trackError: (error, context = {}) => {
    analytics.track('error', {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: Date.now()
    });
  }
};

// Health monitoring
export const healthMonitoring = {
  // Check application health
  checkHealth: async () => {
    // In development or when explicitly disabled, short-circuit with a healthy stub
  const skip = (typeof import.meta !== 'undefined' && (import.meta.env?.DEV === true || import.meta.env?.VITE_SKIP_HEALTHCHECKS === 'true'));
    if (skip) {
      if (import.meta.env?.DEV) {
        console.warn('🧪 Dev mode: healthMonitoring.checkHealth skipped');
      }
      return {
        api: { status: 'healthy', simulated: true, responseTime: Date.now() },
        database: { status: 'healthy', simulated: true, responseTime: Date.now() },
        storage: { status: 'healthy', simulated: true, responseTime: Date.now() },
        timestamp: Date.now()
      };
    }
    const healthChecks = {
      api: await checkApiHealth(),
      database: await checkDatabaseHealth(),
      storage: await checkStorageHealth(),
      timestamp: Date.now()
    };
    
    const isHealthy = Object.values(healthChecks).every(check => check.status === 'healthy');
    
    analytics.track('health_check', {
      healthy: isHealthy,
      checks: healthChecks
    });
    
    return healthChecks;
  },

  // Monitor application metrics
  getMetrics: () => {
    if (typeof window !== 'undefined') {
      const nav = performance.getEntriesByType?.('navigation')?.[0];
      const timing = nav ? {
        loadTime: nav.loadEventEnd - nav.startTime,
        domReady: nav.domContentLoadedEventEnd - nav.startTime,
        redirect: (nav.redirectEnd || 0) - (nav.redirectStart || 0),
        dns: (nav.domainLookupEnd || 0) - (nav.domainLookupStart || 0),
        tcp: (nav.connectEnd || 0) - (nav.connectStart || 0)
      } : null;

      return {
        memory: performance.memory ? {
          used: performance.memory.usedJSHeapSize,
          total: performance.memory.totalJSHeapSize,
          limit: performance.memory.jsHeapSizeLimit
        } : null,
        timing,
        timestamp: Date.now()
      };
    }
    
    return null;
  }
};

// Helper functions for health checks
async function checkApiHealth() {
  try {
    const response = await fetch('/api/health', { timeout: 5000 });
    return {
      status: response.ok ? 'healthy' : 'unhealthy',
      responseTime: Date.now(),
      statusCode: response.status
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      responseTime: Date.now()
    };
  }
}

async function checkDatabaseHealth() {
  // Skip in dev or when disabled via env flag
  const skip = (typeof import.meta !== 'undefined' && (import.meta.env?.DEV === true || import.meta.env?.VITE_SKIP_HEALTHCHECKS === 'true'));
  if (skip) {
    return { status: 'healthy', simulated: true, responseTime: Date.now() };
  }
  try {
    // This would check Supabase connection
    const response = await fetch('/api/database/health', { timeout: 5000 });
    return {
      status: response.ok ? 'healthy' : 'unhealthy',
      responseTime: Date.now()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      responseTime: Date.now()
    };
  }
}

async function checkStorageHealth() {
  // Skip in dev or when disabled via env flag
  const skip = (typeof import.meta !== 'undefined' && (import.meta.env?.DEV === true || import.meta.env?.VITE_SKIP_HEALTHCHECKS === 'true'));
  if (skip) {
    return { status: 'healthy', simulated: true, responseTime: Date.now() };
  }
  try {
    // This would check Supabase Storage
    const response = await fetch('/api/storage/health', { timeout: 5000 });
    return {
      status: response.ok ? 'healthy' : 'unhealthy',
      responseTime: Date.now()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      responseTime: Date.now()
    };
  }
}

// Enhanced alerting system
export const alertingSystem = {
  // Alert rules and thresholds
  rules: new Map(),
  
  // Active alerts
  activeAlerts: new Map(),
  
  // Alert history
  alertHistory: [],
  
  // Initialize alerting system
  init: () => {
    // Set up default alert rules
    alertingSystem.addRule('high_error_rate', {
      condition: 'error_rate_percent > 5',
      severity: 'high',
      cooldown: 300000, // 5 minutes
      description: 'Error rate exceeds 5%'
    });
    
    alertingSystem.addRule('high_response_time', {
      condition: 'avg_response_time > 5000',
      severity: 'medium',
      cooldown: 180000, // 3 minutes
      description: 'Average response time exceeds 5 seconds'
    });
    
    alertingSystem.addRule('memory_usage_high', {
      condition: 'memory_usage_percent > 90',
      severity: 'high',
      cooldown: 120000, // 2 minutes
      description: 'Memory usage exceeds 90%'
    });
    
    console.log('Alerting system initialized with default rules');
  },
  
  // Add alert rule
  addRule: (ruleId, config) => {
    alertingSystem.rules.set(ruleId, {
      ...config,
      id: ruleId,
      created: Date.now(),
      enabled: true
    });
  },
  
  // Check metrics against alert rules
  checkAlerts: (metrics) => {
    const currentTime = Date.now();
    
    for (const [ruleId, rule] of alertingSystem.rules) {
      if (!rule.enabled) continue;
      
      // Check if rule is in cooldown
      const activeAlert = alertingSystem.activeAlerts.get(ruleId);
      if (activeAlert && currentTime - activeAlert.triggered < rule.cooldown) {
        continue;
      }
      
      // Evaluate condition
      const isTriggered = alertingSystem.evaluateCondition(rule.condition, metrics);
      
      if (isTriggered && !activeAlert) {
        // Trigger new alert
        const alert = {
          id: `${ruleId}_${currentTime}`,
          ruleId: ruleId,
          severity: rule.severity,
          description: rule.description,
          triggered: currentTime,
          metrics: { ...metrics },
          status: 'active'
        };
        
        alertingSystem.activeAlerts.set(ruleId, alert);
        alertingSystem.alertHistory.push(alert);
        alertingSystem.notifyAlert(alert);
        
      } else if (!isTriggered && activeAlert) {
        // Resolve alert
        activeAlert.resolved = currentTime;
        activeAlert.status = 'resolved';
        alertingSystem.activeAlerts.delete(ruleId);
        alertingSystem.notifyAlert(activeAlert);
      }
    }
  },
  
  // Evaluate alert condition
  evaluateCondition: (condition, metrics) => {
    try {
      // Simple condition evaluation using a safer approach
      const evaluateExpression = (expr, values) => {
        // Replace variables with actual values
        let evaluatedExpr = expr;
        Object.entries(values).forEach(([key, value]) => {
          const regex = new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
          evaluatedExpr = evaluatedExpr.replace(regex, value);
        });
        
        // Simple expression evaluation for common operators
        if (evaluatedExpr.includes(' > ')) {
          const [left, right] = evaluatedExpr.split(' > ');
          return parseFloat(left.trim()) > parseFloat(right.trim());
        }
        if (evaluatedExpr.includes(' < ')) {
          const [left, right] = evaluatedExpr.split(' < ');
          return parseFloat(left.trim()) < parseFloat(right.trim());
        }
        if (evaluatedExpr.includes(' >= ')) {
          const [left, right] = evaluatedExpr.split(' >= ');
          return parseFloat(left.trim()) >= parseFloat(right.trim());
        }
        if (evaluatedExpr.includes(' <= ')) {
          const [left, right] = evaluatedExpr.split(' <= ');
          return parseFloat(left.trim()) <= parseFloat(right.trim());
        }
        if (evaluatedExpr.includes(' == ')) {
          const [left, right] = evaluatedExpr.split(' == ');
          return parseFloat(left.trim()) === parseFloat(right.trim());
        }
        
        return false;
      };
      
      return evaluateExpression(condition, {
        error_rate_percent: metrics.errorRatePercent || 0,
        avg_response_time: metrics.avgResponseTime || 0,
        memory_usage_percent: metrics.memoryUsagePercent || 0,
        cpu_usage_percent: metrics.cpuUsagePercent || 0
      });
    } catch (error) {
      console.error('Error evaluating alert condition:', condition, error);
      return false;
    }
  },
  
  // Notify alert
  notifyAlert: (alert) => {
    console.log(`ALERT ${alert.status.toUpperCase()}: ${alert.description}`, alert);
    
    // Track alert in analytics
    analytics.track('system_alert', {
      alertId: alert.id,
      ruleId: alert.ruleId,
      severity: alert.severity,
      status: alert.status,
      description: alert.description
    });
    
    // Send to error tracking if high severity
    if (alert.severity === 'high') {
      errorTracking.captureMessage(`High severity alert: ${alert.description}`, 'warning', {
        alert: alert
      });
    }
    
    // Send to real-time monitoring
    realTimeMonitoring.send('alert', alert);
  },
  
  // Get active alerts
  getActiveAlerts: () => {
    return Array.from(alertingSystem.activeAlerts.values());
  },
  
  // Get alert history
  getAlertHistory: (hours = 24) => {
    const cutoff = Date.now() - (hours * 60 * 60 * 1000);
    return alertingSystem.alertHistory.filter(alert => alert.triggered > cutoff);
  }
};

// Performance dashboard utilities
export const performanceDashboard = {
  // Dashboard metrics collection
  metrics: {
    current: {},
    history: [],
    maxHistorySize: 288, // 24 hours at 5-minute intervals
  },
  
  // Initialize dashboard
  init: () => {
    // Start collecting metrics
    setInterval(() => {
      performanceDashboard.collectMetrics();
    }, 300000); // Every 5 minutes
    
    console.log('Performance dashboard initialized');
  },
  
  // Collect comprehensive metrics
  collectMetrics: async () => {
    const timestamp = Date.now();
    
    // System metrics
    const systemMetrics = healthMonitoring.getMetrics();
    
    // Analytics metrics
    const analyticsStatus = window.analyticsEngine?.getStreamStatus() || {};
    
    // Performance metrics
    const performanceMetrics = {
      pageLoadTime: performanceDashboard.getPageLoadTime(),
      domReadyTime: performanceDashboard.getDOMReadyTime(),
      firstPaintTime: performanceDashboard.getFirstPaintTime(),
      resourceLoadTime: performanceDashboard.getResourceLoadTime()
    };
    
    // Error metrics
    const errorMetrics = {
      errorCount: performanceDashboard.getErrorCount(),
      errorRate: performanceDashboard.getErrorRate()
    };
    
    // User interaction metrics
    const interactionMetrics = {
      avgInteractionTime: performanceDashboard.getAvgInteractionTime(),
      clickThroughRate: performanceDashboard.getClickThroughRate()
    };
    
    const metrics = {
      timestamp,
      system: systemMetrics,
      analytics: analyticsStatus,
      performance: performanceMetrics,
      errors: errorMetrics,
      interactions: interactionMetrics,
      overall: performanceDashboard.calculateOverallScore({
        ...performanceMetrics,
        ...errorMetrics,
        ...interactionMetrics
      })
    };
    
    // Store current metrics
    performanceDashboard.metrics.current = metrics;
    
    // Add to history
    performanceDashboard.metrics.history.push(metrics);
    
    // Maintain history size
    if (performanceDashboard.metrics.history.length > performanceDashboard.metrics.maxHistorySize) {
      performanceDashboard.metrics.history.shift();
    }
    
    // Check alerts
    alertingSystem.checkAlerts({
      errorRatePercent: errorMetrics.errorRate * 100,
      avgResponseTime: performanceMetrics.pageLoadTime,
      memoryUsagePercent: systemMetrics?.memory ? 
        (systemMetrics.memory.used / systemMetrics.memory.total) * 100 : 0,
      overallScore: metrics.overall.score
    });
    
    // Track in analytics
    analytics.track('performance_metrics_collected', {
      overallScore: metrics.overall.score,
      errorRate: errorMetrics.errorRate,
      avgLoadTime: performanceMetrics.pageLoadTime
    });
  },
  
  // Performance metric calculations
  getPageLoadTime: () => {
    if (typeof window === 'undefined' || !window.performance) return 0;
    const navigation = performance.getEntriesByType('navigation')[0];
    return navigation ? navigation.loadEventEnd - navigation.loadEventStart : 0;
  },
  
  getDOMReadyTime: () => {
    if (typeof window === 'undefined' || !window.performance) return 0;
    const navigation = performance.getEntriesByType('navigation')[0];
    return navigation ? navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart : 0;
  },
  
  getFirstPaintTime: () => {
    if (typeof window === 'undefined' || !window.performance) return 0;
    const paint = performance.getEntriesByType('paint');
    const fcp = paint.find(entry => entry.name === 'first-contentful-paint');
    return fcp ? fcp.startTime : 0;
  },
  
  getResourceLoadTime: () => {
    if (typeof window === 'undefined' || !window.performance) return 0;
    const resources = performance.getEntriesByType('resource');
    if (resources.length === 0) return 0;
    const totalTime = resources.reduce((sum, resource) => sum + resource.duration, 0);
    return totalTime / resources.length;
  },
  
  getErrorCount: () => {
    // This would be tracked by the error tracking system
    return window.errorTracker?.getRecentErrorCount(300000) || 0; // Last 5 minutes
  },
  
  getErrorRate: () => {
    const errorCount = performanceDashboard.getErrorCount();
    const totalRequests = window.requestTracker?.getRecentRequestCount(300000) || 1;
    return errorCount / Math.max(totalRequests, 1);
  },
  
  getAvgInteractionTime: () => {
    // This would be tracked by user interaction monitoring
    return window.interactionTracker?.getAvgInteractionTime(300000) || 0;
  },
  
  getClickThroughRate: () => {
    // This would be calculated from user analytics
    return window.userAnalytics?.getClickThroughRate(300000) || 0;
  },
  
  // Calculate overall performance score
  calculateOverallScore: (metrics) => {
    let score = 100;
    let factors = [];
    
    // Page load time impact (0-40 points)
    if (metrics.pageLoadTime > 5000) {
      score -= 40;
      factors.push('Slow page load time');
    } else if (metrics.pageLoadTime > 3000) {
      score -= 20;
      factors.push('Moderate page load time');
    }
    
    // Error rate impact (0-30 points)
    if (metrics.errorRate > 0.05) {
      score -= 30;
      factors.push('High error rate');
    } else if (metrics.errorRate > 0.01) {
      score -= 15;
      factors.push('Moderate error rate');
    }
    
    // First paint time impact (0-20 points)
    if (metrics.firstPaintTime > 3000) {
      score -= 20;
      factors.push('Slow first paint');
    } else if (metrics.firstPaintTime > 1500) {
      score -= 10;
      factors.push('Moderate first paint time');
    }
    
    // Resource load time impact (0-10 points)
    if (metrics.resourceLoadTime > 2000) {
      score -= 10;
      factors.push('Slow resource loading');
    }
    
    score = Math.max(0, Math.min(100, score));
    
    let grade = 'F';
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';
    
    return {
      score: Math.round(score),
      grade: grade,
      factors: factors,
      status: score >= 80 ? 'excellent' : score >= 60 ? 'good' : score >= 40 ? 'poor' : 'critical'
    };
  },
  
  // Get dashboard data
  getDashboardData: (timeRange = '1h') => {
    const now = Date.now();
    let timeFilter;
    
    switch (timeRange) {
      case '1h':
        timeFilter = now - (60 * 60 * 1000);
        break;
      case '6h':
        timeFilter = now - (6 * 60 * 60 * 1000);
        break;
      case '24h':
        timeFilter = now - (24 * 60 * 60 * 1000);
        break;
      default:
        timeFilter = now - (60 * 60 * 1000);
    }
    
    const filteredHistory = performanceDashboard.metrics.history.filter(
      m => m.timestamp > timeFilter
    );
    
    return {
      current: performanceDashboard.metrics.current,
      history: filteredHistory,
      summary: performanceDashboard.calculateSummary(filteredHistory),
      alerts: alertingSystem.getActiveAlerts(),
      alertHistory: alertingSystem.getAlertHistory(24)
    };
  },
  
  // Calculate summary statistics
  calculateSummary: (history) => {
    if (history.length === 0) return {};
    
    const scores = history.map(h => h.overall?.score || 0);
    const loadTimes = history.map(h => h.performance?.pageLoadTime || 0);
    const errorRates = history.map(h => h.errors?.errorRate || 0);
    
    return {
      avgScore: scores.reduce((a, b) => a + b, 0) / scores.length,
      minScore: Math.min(...scores),
      maxScore: Math.max(...scores),
      avgLoadTime: loadTimes.reduce((a, b) => a + b, 0) / loadTimes.length,
      avgErrorRate: errorRates.reduce((a, b) => a + b, 0) / errorRates.length,
      dataPoints: history.length
    };
  }
};

// Real-time monitoring with enhanced capabilities
export const realTimeMonitoring = {
  // WebSocket connection for real-time updates
  ws: null,
  connectionStatus: 'disconnected',
  reconnectAttempts: 0,
  maxReconnectAttempts: 5,
  
  // Initialize real-time monitoring
  init: (url) => {
    if (typeof window !== 'undefined') {
      // Skip WebSocket in development if no server is available
      if (import.meta.env.DEV && (!url || url.includes('localhost'))) {
        console.warn('WebSocket server not available in development mode - skipping real-time monitoring');
        realTimeMonitoring.connectionStatus = 'disabled';
        return Promise.resolve();
      }
      
      try {
        realTimeMonitoring.ws = new WebSocket(url);
        
        realTimeMonitoring.ws.onopen = () => {
          console.log('Real-time monitoring connected');
          realTimeMonitoring.connectionStatus = 'connected';
          realTimeMonitoring.reconnectAttempts = 0;
          analytics.track('realtime_connected');
          
          // Send initial system info
          realTimeMonitoring.send('system_info', {
            userAgent: navigator.userAgent,
            url: window.location.href,
            timestamp: Date.now()
          });
        };
        
        realTimeMonitoring.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            handleRealTimeUpdate(data);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };
        
        realTimeMonitoring.ws.onclose = () => {
          console.log('Real-time monitoring disconnected');
          realTimeMonitoring.connectionStatus = 'disconnected';
          analytics.track('realtime_disconnected');
          
          // Don't attempt to reconnect in development
          if (import.meta.env.DEV) {
            console.log('WebSocket closed in development - not attempting to reconnect');
            return;
          }
          
          // Attempt to reconnect with exponential backoff
          if (realTimeMonitoring.reconnectAttempts < realTimeMonitoring.maxReconnectAttempts) {
            const delay = Math.pow(2, realTimeMonitoring.reconnectAttempts) * 1000;
            setTimeout(() => {
              realTimeMonitoring.reconnectAttempts++;
              realTimeMonitoring.init(url);
            }, delay);
          }
        };
        
        realTimeMonitoring.ws.onerror = (error) => {
          console.warn('Real-time monitoring connection failed:', error);
          realTimeMonitoring.connectionStatus = 'error';
          
          // In development, just log the error and disable monitoring
          if (import.meta.env.DEV) {
            console.warn('WebSocket connection failed in development - real-time monitoring disabled');
            realTimeMonitoring.connectionStatus = 'disabled';
            return;
          }
          
          errorTracking.captureError(error, { context: 'websocket' });
        };
      } catch (error) {
        console.warn('Failed to initialize real-time monitoring:', error);
        realTimeMonitoring.connectionStatus = 'error';
        
        // In development, mark as disabled instead of error
        if (import.meta.env.DEV) {
          realTimeMonitoring.connectionStatus = 'disabled';
        }
      }
    }
  },
  
  // Send real-time update
  send: (type, data) => {
    if (realTimeMonitoring.ws && realTimeMonitoring.ws.readyState === WebSocket.OPEN) {
      realTimeMonitoring.ws.send(JSON.stringify({
        type,
        data,
        timestamp: Date.now(),
        sessionId: window.sessionId || 'unknown'
      }));
    }
  },
  
  // Get connection status
  getStatus: () => {
    return {
      status: realTimeMonitoring.connectionStatus,
      reconnectAttempts: realTimeMonitoring.reconnectAttempts,
      connected: realTimeMonitoring.ws?.readyState === WebSocket.OPEN
    };
  }
};

// Handle real-time updates
function handleRealTimeUpdate(data) {
  switch (data.type) {
    case 'error_alert':
      errorTracking.captureMessage(data.message, 'error', data.context);
      break;
      
    case 'performance_alert':
      analytics.track('performance_alert', data);
      break;
      
    case 'user_activity':
      analytics.track('user_activity', data);
      break;
      
    default:
      console.log('Unknown real-time update:', data);
  }
}

// Initialize all monitoring with enhanced capabilities
export const initializeMonitoring = (config) => {
  const { 
    sentryDsn, 
    analyticsId, 
    realtimeUrl,
    alertingEnabled = true,
    dashboardEnabled = true,
    customAlertRules = []
  } = config;
  
  // Initialize error tracking
  if (sentryDsn) {
    errorTracking.init(sentryDsn, import.meta.env.MODE);
  }
  
  // Initialize analytics
  if (analyticsId) {
    analytics.init(analyticsId);
  }
  
  // Initialize performance monitoring
  performanceMonitoring.trackPageLoad();
  
  // Initialize alerting system
  if (alertingEnabled) {
    alertingSystem.init();
    
    // Add custom alert rules
    customAlertRules.forEach(rule => {
      alertingSystem.addRule(rule.id, rule);
    });
  }
  
  // Initialize performance dashboard
  if (dashboardEnabled) {
    performanceDashboard.init();
  }
  
  // Initialize real-time monitoring
  if (realtimeUrl) {
    realTimeMonitoring.init(realtimeUrl);
  }
  
  // Periodic health checks
  const skipHealth = (typeof import.meta !== 'undefined' && (import.meta.env?.DEV === true || import.meta.env?.VITE_SKIP_HEALTHCHECKS === 'true'));
  if (!skipHealth) {
    setInterval(() => {
      healthMonitoring.checkHealth();
    }, 5 * 60 * 1000); // Every 5 minutes
  } else if (import.meta.env?.DEV) {
    console.warn('🧪 Dev mode: periodic health checks disabled');
  }
  
  // Periodic metrics collection
  setInterval(() => {
    const metrics = healthMonitoring.getMetrics();
    if (metrics) {
      analytics.track('application_metrics', metrics);
    }
  }, 60 * 1000); // Every minute
  
  // Global error handler for enhanced error tracking
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (event) => {
      errorTracking.captureError(event.error, {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        message: event.message
      });
    });
    
    window.addEventListener('unhandledrejection', (event) => {
      errorTracking.captureError(event.reason, {
        type: 'unhandledRejection',
        promise: event.promise
      });
    });
  }
  
  console.log('Enhanced monitoring system initialized with:');
  console.log('- Error tracking:', !!sentryDsn);
  console.log('- Analytics:', !!analyticsId);
  console.log('- Real-time monitoring:', !!realtimeUrl);
  console.log('- Alerting system:', alertingEnabled);
  console.log('- Performance dashboard:', dashboardEnabled);
};

const monitoring = {
  errorTracking,
  performanceMonitoring,
  analytics,
  healthMonitoring,
  realTimeMonitoring,
  alertingSystem,
  performanceDashboard,
  initializeMonitoring
};

export default monitoring;