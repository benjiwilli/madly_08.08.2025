// Performance monitoring and alerting utilities
class PerformanceMonitor {
  constructor() {
    this.isInitialized = false;
    this.metrics = new Map();
    this.alerts = new Map();
    this.observers = new Map();
  this.isDev = (typeof import.meta !== 'undefined' && import.meta?.env?.DEV === true);
    // In dev, use more permissive thresholds to reduce noise
    this.thresholds = this.isDev ? {
      FCP: 3500,
      LCP: 6000,
      FID: 150,
      CLS: 0.2,
      TTFB: 900,
      memoryUsage: 150 * 1024 * 1024,
      renderTime: 24,
      bundleSize: 8 * 1024 * 1024
    } : {
      FCP: 2500, // First Contentful Paint
      LCP: 4000, // Largest Contentful Paint
      FID: 100,  // First Input Delay
      CLS: 0.1,  // Cumulative Layout Shift
      TTFB: 600, // Time to First Byte
      memoryUsage: 100 * 1024 * 1024, // 100MB
      renderTime: 16, // 60fps target
      bundleSize: 5 * 1024 * 1024 // 5MB
    };
    this.alertCallbacks = new Set();
  }

  init() {
    if (this.isInitialized) return;

    this.setupPerformanceObservers();
    this.setupMemoryMonitoring();
    this.setupRenderTimeTracking();
    this.setupNetworkMonitoring();
    this.startPeriodicChecks();

    this.isInitialized = true;
    console.log('🔍 Performance monitoring initialized');
  }

  // Set up Web API performance observers
  setupPerformanceObservers() {
    // Core Web Vitals
    if ('PerformanceObserver' in window) {
      // Largest Contentful Paint
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          this.recordMetric('LCP', lastEntry.startTime);
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.set('lcp', lcpObserver);
      } catch (e) {
        // No-op: observer not supported in this browser
      }

      // First Input Delay
      try {
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            this.recordMetric('FID', entry.processingStart - entry.startTime);
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.set('fid', fidObserver);
      } catch (e) {
        // No-op: observer not supported in this browser
      }

      // Cumulative Layout Shift
      try {
        const clsObserver = new PerformanceObserver((list) => {
          let clsValue = 0;
          list.getEntries().forEach(entry => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          });
          this.recordMetric('CLS', clsValue);
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.set('cls', clsObserver);
      } catch (e) {
        // No-op: observer not supported in this browser
      }

      // Navigation timing
      try {
        const navObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            this.recordMetric('TTFB', entry.responseStart - entry.requestStart);
            this.recordMetric('FCP', entry.loadEventEnd - entry.loadEventStart);
          });
        });
        navObserver.observe({ entryTypes: ['navigation'] });
        this.observers.set('navigation', navObserver);
      } catch (e) {
        // No-op: observer not supported in this browser
      }
    }
  }

  // Monitor memory usage
  setupMemoryMonitoring() {
    if ('memory' in performance) {
      setInterval(() => {
        const memory = performance.memory;
        this.recordMetric('heapUsed', memory.usedJSHeapSize);
        this.recordMetric('heapTotal', memory.totalJSHeapSize);
        this.recordMetric('heapLimit', memory.jsHeapSizeLimit);

        // Check for memory leaks
        const memoryGrowth = this.getMetricTrend('heapUsed', 10);
        if (memoryGrowth > this.thresholds.memoryUsage) {
          this.triggerAlert('MEMORY_LEAK', {
            current: memory.usedJSHeapSize,
            growth: memoryGrowth,
            threshold: this.thresholds.memoryUsage
          });
        }
      }, 30000); // Check every 30 seconds
    }
  }

  // Track render performance
  setupRenderTimeTracking() {
    let frameCount = 0;
    let lastTime = performance.now();
    
    const measureFrame = (currentTime) => {
      frameCount++;
      
      if (currentTime - lastTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
        this.recordMetric('FPS', fps);
        
        if (fps < 30) {
          this.triggerAlert('LOW_FPS', {
            fps,
            threshold: 30
          });
        }
        
        frameCount = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(measureFrame);
    };
    
    requestAnimationFrame(measureFrame);
  }

  // Monitor network performance
  setupNetworkMonitoring() {
    if ('connection' in navigator) {
      const connection = navigator.connection;
      
      const updateConnection = () => {
        this.recordMetric('networkType', connection.effectiveType);
        this.recordMetric('downlink', connection.downlink);
        this.recordMetric('rtt', connection.rtt);
        
        if (connection.downlink < 1) {
          this.triggerAlert('SLOW_CONNECTION', {
            downlink: connection.downlink,
            rtt: connection.rtt,
            type: connection.effectiveType
          });
        }
      };
      
      connection.addEventListener('change', updateConnection);
      updateConnection(); // Initial measurement
    }
  }

  // Periodic health checks
  startPeriodicChecks() {
    setInterval(() => {
      this.checkBundleSize();
      this.checkResourceLoad();
      this.cleanupOldMetrics();
    }, 60000); // Check every minute
  }

  // Check bundle size
  checkBundleSize() {
    if ('getEntriesByType' in performance) {
      const resources = performance.getEntriesByType('resource');
      let totalSize = 0;
      
      resources.forEach(resource => {
        if (resource.name.includes('.js')) {
          totalSize += resource.transferSize || 0;
        }
      });
      
      this.recordMetric('bundleSize', totalSize);
      
  // Suppress LARGE_BUNDLE alerts in dev; still record the metric
  if (!this.isDev && totalSize > this.thresholds.bundleSize) {
        this.triggerAlert('LARGE_BUNDLE', {
          size: totalSize,
          threshold: this.thresholds.bundleSize
        });
      }
    }
  }

  // Check resource loading performance
  checkResourceLoad() {
    if ('getEntriesByType' in performance) {
      const resources = performance.getEntriesByType('resource');
      const slowResources = resources.filter(resource => 
        resource.duration > 3000 // 3 seconds
      );
      
      if (slowResources.length > 0) {
        this.triggerAlert('SLOW_RESOURCES', {
          count: slowResources.length,
          resources: slowResources.map(r => ({
            name: r.name,
            duration: r.duration
          }))
        });
      }
    }
  }

  // Record a performance metric
  recordMetric(name, value) {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    
    const metrics = this.metrics.get(name);
    metrics.push({
      value,
      timestamp: Date.now()
    });
    
    // Keep only last 100 measurements
    if (metrics.length > 100) {
      metrics.splice(0, metrics.length - 100);
    }
    
    // Check thresholds
    this.checkThreshold(name, value);
  }

  // Check if metric exceeds threshold
  checkThreshold(name, value) {
    const threshold = this.thresholds[name];
    if (threshold && value > threshold) {
      this.triggerAlert(`${name.toUpperCase()}_THRESHOLD`, {
        metric: name,
        value,
        threshold
      });
    }
  }

  // Get metric trend (average change over last N readings)
  getMetricTrend(name, count = 5) {
    const metrics = this.metrics.get(name) || [];
    if (metrics.length < count) return 0;
    
    const recent = metrics.slice(-count);
    const oldest = recent[0].value;
    const newest = recent[recent.length - 1].value;
    
    return newest - oldest;
  }

  // Trigger performance alert
  triggerAlert(type, data) {
    const alertKey = `${type}_${Date.now()}`;
    const alert = {
      type,
      data,
      timestamp: new Date().toISOString(),
      severity: this.getAlertSeverity(type)
    };
    
    this.alerts.set(alertKey, alert);
    
    // Notify callbacks
    this.alertCallbacks.forEach(callback => {
      try {
        callback(alert);
      } catch (e) {
        console.error('Alert callback error:', e);
      }
    });
    
    // Log to console in development (summarized per type per minute to reduce noise)
    if (this.isDev) {
      const lastKey = `lastLog_${type}`;
      const last = this.metrics.get(lastKey) || 0;
      const now = Date.now();
      // Reduce frequency and suppress some noisy alerts in dev
      const suppressed = ['LOW_FPS', 'SLOW_RESOURCES'];
      if (suppressed.includes(type)) return;
      if (now - last > 120000) {
        console.warn(`⚠️ Performance Alert [${type}] (summary):`, data);
        this.metrics.set(lastKey, now);
      }
    }
    
    // Send to error tracking
    if (window.errorTracker) {
      window.errorTracker.captureError(`Performance Alert: ${type}`, {
        alertData: data,
        severity: alert.severity
      });
    }
  }

  // Determine alert severity
  getAlertSeverity(type) {
    const criticalAlerts = ['MEMORY_LEAK', 'LOW_FPS', 'LARGE_BUNDLE'];
    const warningAlerts = ['SLOW_CONNECTION', 'SLOW_RESOURCES'];
    
    if (criticalAlerts.includes(type)) return 'critical';
    if (warningAlerts.includes(type)) return 'warning';
    return 'info';
  }

  // Clean up old metrics and alerts
  cleanupOldMetrics() {
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    
    // Clean metrics
    this.metrics.forEach((metrics, name) => {
      const filtered = metrics.filter(m => m.timestamp > oneHourAgo);
      this.metrics.set(name, filtered);
    });
    
    // Clean alerts
    this.alerts.forEach((alert, key) => {
      if (new Date(alert.timestamp).getTime() < oneHourAgo) {
        this.alerts.delete(key);
      }
    });
  }

  // Subscribe to performance alerts
  onAlert(callback) {
    this.alertCallbacks.add(callback);
    return () => this.alertCallbacks.delete(callback);
  }

  // Get current metrics summary
  getMetricsSummary() {
    const summary = {};
    
    this.metrics.forEach((metrics, name) => {
      if (metrics.length > 0) {
        const values = metrics.map(m => m.value);
        summary[name] = {
          current: values[values.length - 1],
          average: values.reduce((a, b) => a + b) / values.length,
          min: Math.min(...values),
          max: Math.max(...values),
          count: values.length
        };
      }
    });
    
    return summary;
  }

  // Get recent alerts
  getRecentAlerts(count = 10) {
    return Array.from(this.alerts.values())
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, count);
  }

  // Mark resource timing
  markResourceTiming(name, startTime) {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    this.recordMetric(`resource_${name}`, duration);
    
    if (duration > 1000) { // 1 second threshold
      this.triggerAlert('SLOW_RESOURCE_LOAD', {
        resource: name,
        duration,
        threshold: 1000
      });
    }
  }

  // Destroy monitor
  destroy() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
    this.metrics.clear();
    this.alerts.clear();
    this.alertCallbacks.clear();
    this.isInitialized = false;
  }
}

// Create singleton instance
const performanceMonitor = new PerformanceMonitor();

// Export for use in components
export default performanceMonitor;

// Export individual functions for convenience
export const recordMetric = (name, value) => performanceMonitor.recordMetric(name, value);
export const markResourceTiming = (name, startTime) => performanceMonitor.markResourceTiming(name, startTime);
export const onAlert = (callback) => performanceMonitor.onAlert(callback);
export const getMetricsSummary = () => performanceMonitor.getMetricsSummary();
export const getRecentAlerts = (count) => performanceMonitor.getRecentAlerts(count);