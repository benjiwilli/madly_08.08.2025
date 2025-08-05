/**
 * Enterprise Performance Monitor Service
 * Monitors system performance, API response times, and resource utilization
 * Provides institutional-grade performance analytics and alerting
 */

class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.alerts = new Map();
    this.thresholds = new Map();
    this.activeMonitors = new Set();
    
    this.initializePerformanceMonitoring();
  }

  // Initialize performance monitoring framework
  initializePerformanceMonitoring() {
    // Set up default performance thresholds
    this.thresholds.set('api_response_time', {
      warning: 1000,  // 1 second
      critical: 3000  // 3 seconds
    });

    this.thresholds.set('memory_usage', {
      warning: 0.8,   // 80%
      critical: 0.9   // 90%
    });

    this.thresholds.set('cpu_usage', {
      warning: 0.7,   // 70%
      critical: 0.9   // 90%
    });

    this.thresholds.set('error_rate', {
      warning: 0.05,  // 5%
      critical: 0.1   // 10%
    });

    // Initialize metric storage
    this.initializeMetrics();
  }

  // Initialize metric storage
  initializeMetrics() {
    const metricTypes = [
      'api_response_time',
      'memory_usage',
      'cpu_usage',
      'error_rate',
      'request_count',
      'concurrent_users',
      'database_query_time',
      'cache_hit_rate'
    ];

    metricTypes.forEach(type => {
      this.metrics.set(type, {
        current: 0,
        history: [],
        min: Infinity,
        max: -Infinity,
        average: 0,
        lastUpdated: new Date().toISOString()
      });
    });
  }

  // Start monitoring a service
  startMonitoring(service) {
    const serviceName = service.constructor.name;
    
    if (this.activeMonitors.has(serviceName)) {
      console.log(`📊 Performance monitoring already active for ${serviceName}`);
      return false;
    }

    this.activeMonitors.add(serviceName);
    
    // Set up periodic monitoring
    this.setupPeriodicMonitoring(serviceName);
    
    console.log(`📊 Performance monitoring started for ${serviceName}`);
    return true;
  }

  // Stop monitoring a service
  stopMonitoring(serviceName) {
    this.activeMonitors.delete(serviceName);
    console.log(`📊 Performance monitoring stopped for ${serviceName}`);
  }

  // Record a performance metric
  recordMetric(type, value, context = {}) {
    const metric = this.metrics.get(type);
    
    if (!metric) {
      console.warn(`⚠️ Unknown metric type: ${type}`);
      return;
    }

    // Update current value
    metric.current = value;
    metric.lastUpdated = new Date().toISOString();

    // Update min/max
    metric.min = Math.min(metric.min, value);
    metric.max = Math.max(metric.max, value);

    // Add to history (keep last 1000 entries)
    metric.history.push({
      value,
      timestamp: new Date().toISOString(),
      context
    });

    if (metric.history.length > 1000) {
      metric.history.shift();
    }

    // Calculate average
    metric.average = metric.history.reduce((sum, entry) => sum + entry.value, 0) / metric.history.length;

    // Check thresholds
    this.checkThresholds(type, value, context);
  }

  // Check performance thresholds
  checkThresholds(metricType, value, context = {}) {
    const threshold = this.thresholds.get(metricType);
    
    if (!threshold) return;

    let alertLevel = null;
    
    if (value >= threshold.critical) {
      alertLevel = 'critical';
    } else if (value >= threshold.warning) {
      alertLevel = 'warning';
    }

    if (alertLevel) {
      this.triggerAlert(metricType, alertLevel, value, threshold, context);
    }
  }

  // Trigger performance alert
  triggerAlert(metricType, level, value, threshold, context) {
    const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const alert = {
      id: alertId,
      metricType,
      level,
      value,
      threshold: threshold[level],
      context,
      timestamp: new Date().toISOString(),
      acknowledged: false,
      resolved: false
    };

    this.alerts.set(alertId, alert);

    // Log alert based on severity
    if (level === 'critical') {
      console.error(`🚨 CRITICAL PERFORMANCE ALERT: ${metricType} = ${value} (threshold: ${threshold[level]})`, context);
    } else {
      console.warn(`⚠️ PERFORMANCE WARNING: ${metricType} = ${value} (threshold: ${threshold[level]})`, context);
    }

    return alertId;
  }

  // Measure execution time of a function
  async measureExecutionTime(functionName, asyncFunction) {
    const startTime = performance.now();
    
    try {
      const result = await asyncFunction();
      const executionTime = performance.now() - startTime;
      
      this.recordMetric('api_response_time', executionTime, {
        function: functionName,
        success: true
      });
      
      return { result, executionTime };
    } catch (error) {
      const executionTime = performance.now() - startTime;
      
      this.recordMetric('api_response_time', executionTime, {
        function: functionName,
        success: false,
        error: error.message
      });

      this.recordMetric('error_rate', 1, {
        function: functionName,
        error: error.message
      });

      throw error;
    }
  }

  // Get current performance metrics
  getMetrics() {
    const metricsSnapshot = {};
    
    for (const [type, metric] of this.metrics.entries()) {
      metricsSnapshot[type] = {
        current: metric.current,
        min: metric.min === Infinity ? 0 : metric.min,
        max: metric.max === -Infinity ? 0 : metric.max,
        average: Math.round(metric.average * 100) / 100,
        lastUpdated: metric.lastUpdated,
        dataPoints: metric.history.length
      };
    }

    return metricsSnapshot;
  }

  // Get performance alerts
  getAlerts(level = null) {
    let alerts = Array.from(this.alerts.values());
    
    if (level) {
      alerts = alerts.filter(alert => alert.level === level);
    }

    return alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // Acknowledge an alert
  acknowledgeAlert(alertId, acknowledgedBy) {
    const alert = this.alerts.get(alertId);
    
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedBy = acknowledgedBy;
      alert.acknowledgedAt = new Date().toISOString();
    }

    return alert;
  }

  // Resolve an alert
  resolveAlert(alertId, resolvedBy, resolution) {
    const alert = this.alerts.get(alertId);
    
    if (alert) {
      alert.resolved = true;
      alert.resolvedBy = resolvedBy;
      alert.resolvedAt = new Date().toISOString();
      alert.resolution = resolution;
    }

    return alert;
  }

  // Generate performance report
  generatePerformanceReport(timeframe = '24h') {
    const timeframeMs = this.parseTimeframe(timeframe);
    const cutoffDate = new Date(Date.now() - timeframeMs);
    
    const report = {
      timeframe,
      generatedAt: new Date().toISOString(),
      metrics: {},
      alerts: {
        total: 0,
        critical: 0,
        warning: 0,
        unresolved: 0
      },
      summary: {},
      recommendations: []
    };

    // Process metrics
    for (const [type, metric] of this.metrics.entries()) {
      const recentData = metric.history.filter(entry => 
        new Date(entry.timestamp) >= cutoffDate
      );

      if (recentData.length > 0) {
        const values = recentData.map(entry => entry.value);
        report.metrics[type] = {
          current: metric.current,
          average: values.reduce((sum, val) => sum + val, 0) / values.length,
          min: Math.min(...values),
          max: Math.max(...values),
          dataPoints: recentData.length
        };
      }
    }

    // Process alerts
    const recentAlerts = Array.from(this.alerts.values()).filter(alert =>
      new Date(alert.timestamp) >= cutoffDate
    );

    report.alerts.total = recentAlerts.length;
    report.alerts.critical = recentAlerts.filter(a => a.level === 'critical').length;
    report.alerts.warning = recentAlerts.filter(a => a.level === 'warning').length;
    report.alerts.unresolved = recentAlerts.filter(a => !a.resolved).length;

    // Generate summary
    report.summary = this.generateSummary(report.metrics, report.alerts);

    // Generate recommendations
    report.recommendations = this.generateRecommendations(report.metrics, report.alerts);

    return report;
  }

  // Generate performance summary
  generateSummary(metrics, alerts) {
    const summary = {
      overallHealth: 'good',
      primaryConcerns: [],
      keyInsights: []
    };

    // Determine overall health
    if (alerts.critical > 0) {
      summary.overallHealth = 'critical';
      summary.primaryConcerns.push(`${alerts.critical} critical performance issues detected`);
    } else if (alerts.warning > 5) {
      summary.overallHealth = 'warning';
      summary.primaryConcerns.push(`${alerts.warning} performance warnings detected`);
    }

    // Add key insights
    if (metrics.api_response_time) {
      summary.keyInsights.push(
        `Average API response time: ${Math.round(metrics.api_response_time.average)}ms`
      );
    }

    if (metrics.error_rate) {
      const errorPercentage = (metrics.error_rate.average * 100).toFixed(2);
      summary.keyInsights.push(`Error rate: ${errorPercentage}%`);
    }

    return summary;
  }

  // Generate performance recommendations
  generateRecommendations(metrics, alerts) {
    const recommendations = [];

    if (alerts.critical > 0) {
      recommendations.push({
        priority: 'immediate',
        action: 'Address critical performance issues immediately',
        impact: 'Prevents service degradation and user impact'
      });
    }

    if (metrics.api_response_time && metrics.api_response_time.average > 2000) {
      recommendations.push({
        priority: 'high',
        action: 'Optimize API response times',
        impact: 'Improves user experience and system efficiency'
      });
    }

    if (metrics.memory_usage && metrics.memory_usage.average > 0.8) {
      recommendations.push({
        priority: 'medium',
        action: 'Review memory usage patterns and optimize',
        impact: 'Prevents potential out-of-memory issues'
      });
    }

    return recommendations;
  }

  // Set up periodic monitoring
  setupPeriodicMonitoring(serviceName) {
    // Simulate periodic performance data collection
    setInterval(() => {
      this.collectSystemMetrics(serviceName);
    }, 30000); // Every 30 seconds
  }

  // Collect system performance metrics
  collectSystemMetrics(serviceName) {
    // Simulate metric collection
    this.recordMetric('memory_usage', Math.random() * 0.5 + 0.3, { service: serviceName });
    this.recordMetric('cpu_usage', Math.random() * 0.4 + 0.2, { service: serviceName });
    this.recordMetric('concurrent_users', Math.floor(Math.random() * 100) + 10, { service: serviceName });
    this.recordMetric('cache_hit_rate', Math.random() * 0.3 + 0.7, { service: serviceName });
  }

  // Helper method to parse timeframe strings
  parseTimeframe(timeframe) {
    const unit = timeframe.slice(-1);
    const value = parseInt(timeframe.slice(0, -1));

    const multipliers = {
      'h': 60 * 60 * 1000,
      'd': 24 * 60 * 60 * 1000,
      'w': 7 * 24 * 60 * 60 * 1000,
      'm': 30 * 24 * 60 * 60 * 1000
    };

    return value * (multipliers[unit] || multipliers['h']);
  }
}

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();
export default performanceMonitor;
