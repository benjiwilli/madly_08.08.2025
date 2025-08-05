import React from 'react';

/**
 * Performance Optimizer Service
 * Monitors and optimizes application performance with comprehensive tracking
 */

class PerformanceOptimizer {
  constructor() {
    this.metrics = new Map();
    this.observers = new Map();
    this.thresholds = {
      componentRender: 16, // 60fps = 16.67ms
      apiCall: 200,
      bundleSize: 1000000, // 1MB
      memoryUsage: 50000000 // 50MB
    };
  }

  // Monitor component performance
  measureComponent(componentName, renderFn) {
    const start = performance.now();
    const result = renderFn();
    const duration = performance.now() - start;
    
    this.recordMetric('componentRender', componentName, duration);
    
    if (duration > this.thresholds.componentRender) {
      console.warn(`⚠️ Slow component render: ${componentName} (${duration.toFixed(2)}ms)`);
    }
    
    return result;
  }

  // Monitor API call performance
  async measureApiCall(endpoint, requestFn) {
    const start = performance.now();
    try {
      const result = await requestFn();
      const duration = performance.now() - start;
      
      this.recordMetric('apiCall', endpoint, duration);
      
      if (duration > this.thresholds.apiCall) {
        console.warn(`⚠️ Slow API call: ${endpoint} (${duration.toFixed(2)}ms)`);
      }
      
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.recordMetric('apiCallError', endpoint, duration);
      throw error;
    }
  }

  // Record performance metric
  recordMetric(type, identifier, value) {
    const key = `${type}_${identifier}`;
    if (!this.metrics.has(key)) {
      this.metrics.set(key, []);
    }
    
    const metrics = this.metrics.get(key);
    metrics.push({
      value,
      timestamp: Date.now()
    });
    
    // Keep only last 100 measurements
    if (metrics.length > 100) {
      metrics.shift();
    }
  }

  // Get performance recommendations
  getRecommendations() {
    const recommendations = [];
    
    // Component performance analysis
    for (const [key, metrics] of this.metrics) {
      if (key.startsWith('componentRender_')) {
        const componentName = key.replace('componentRender_', '');
        const avgTime = this.calculateAverage(metrics);
        
        if (avgTime > this.thresholds.componentRender) {
          recommendations.push({
            type: 'performance',
            severity: 'high',
            component: componentName,
            issue: `Slow render time: ${avgTime.toFixed(2)}ms`,
            suggestion: 'Consider memoization with React.memo() or useMemo()'
          });
        }
      }
    }
    
    return recommendations;
  }

  // Calculate average from metrics array
  calculateAverage(metrics) {
    if (metrics.length === 0) return 0;
    const sum = metrics.reduce((acc, metric) => acc + metric.value, 0);
    return sum / metrics.length;
  }

  // Set up performance monitoring
  setupMonitoring() {
    // Web Vitals monitoring
    if ('web-vital' in window) {
      this.setupWebVitals();
    }
    
    // Memory monitoring
    if (performance.memory) {
      this.setupMemoryMonitoring();
    }
    
    // Bundle size monitoring
    this.setupBundleMonitoring();
  }

  setupWebVitals() {
    // Monitor Core Web Vitals
    const vitals = ['FCP', 'LCP', 'FID', 'CLS'];
    
    vitals.forEach(vital => {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          this.recordMetric('webVital', vital, entry.value);
        }
      }).observe({ entryTypes: ['measure'] });
    });
  }

  setupMemoryMonitoring() {
    setInterval(() => {
      if (performance.memory) {
        const memoryUsage = performance.memory.usedJSHeapSize;
        this.recordMetric('memory', 'usage', memoryUsage);
        
        if (memoryUsage > this.thresholds.memoryUsage) {
          console.warn(`⚠️ High memory usage: ${(memoryUsage / 1024 / 1024).toFixed(2)}MB`);
        }
      }
    }, 30000); // Check every 30 seconds
  }

  setupBundleMonitoring() {
    // Monitor script tags to estimate bundle size
    const scripts = document.querySelectorAll('script[src]');
    let totalSize = 0;
    
    scripts.forEach(script => {
      // This is an approximation - in real scenarios, use webpack-bundle-analyzer
      totalSize += script.src.length * 100; // rough estimate
    });
    
    this.recordMetric('bundle', 'size', totalSize);
  }

  // Generate performance report
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      metrics: {},
      recommendations: this.getRecommendations(),
      summary: {
        totalMetrics: this.metrics.size,
        averageComponentRender: 0,
        averageApiCall: 0
      }
    };

    // Calculate summary statistics
    for (const [key, metrics] of this.metrics) {
      const avg = this.calculateAverage(metrics);
      report.metrics[key] = {
        average: avg,
        count: metrics.length,
        latest: metrics[metrics.length - 1]?.value || 0
      };

      if (key.startsWith('componentRender_')) {
        report.summary.averageComponentRender += avg;
      } else if (key.startsWith('apiCall_')) {
        report.summary.averageApiCall += avg;
      }
    }

    return report;
  }

  // Clear metrics
  reset() {
    this.metrics.clear();
    this.observers.clear();
  }
}

// Singleton instance
const performanceOptimizer = new PerformanceOptimizer();

// Higher-order component for performance monitoring
export const withPerformanceMonitoring = (WrappedComponent, componentName) => {
  return function PerformanceMonitoredComponent(props) {
    return performanceOptimizer.measureComponent(
      componentName || WrappedComponent.name,
      () => React.createElement(WrappedComponent, props)
    );
  };
};

// Hook for API call monitoring
export const usePerformantApiCall = () => {
  return (endpoint, requestFn) => {
    return performanceOptimizer.measureApiCall(endpoint, requestFn);
  };
};

export default performanceOptimizer;
