// Memory leak detection and prevention utilities
class MemoryLeakDetector {
  constructor() {
    this.isMonitoring = false;
    this.memorySnapshots = [];
    this.maxSnapshots = 50;
    this.alertThresholds = {
      heapGrowth: 50 * 1024 * 1024, // 50MB growth
      retainedSize: 100 * 1024 * 1024, // 100MB retained
      objectCount: 10000, // 10k objects
      listenerCount: 100 // 100 event listeners
    };
    
    this.componentInstances = new Map();
    this.eventListeners = new Set();
    this.intervals = new Set();
    this.timeouts = new Set();
    this.subscriptions = new Set();
    
    this.leakDetectors = new Map();
    this.setupBuiltInDetectors();
  }

  // Initialize memory monitoring
  init() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.startMemoryTracking();
    this.patchGlobalFunctions();
    this.setupPerformanceObserver();
    
    console.log('🔍 Memory leak detection initialized');
  }

  // Start tracking memory usage
  startMemoryTracking() {
    if (!('memory' in performance)) {
      console.warn('Performance memory API not available');
      return;
    }

    const trackMemory = () => {
      const memory = performance.memory;
      const snapshot = {
        timestamp: Date.now(),
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
        // Additional tracking
        componentCount: this.componentInstances.size,
        listenerCount: this.eventListeners.size,
        intervalCount: this.intervals.size,
        timeoutCount: this.timeouts.size,
        subscriptionCount: this.subscriptions.size
      };

      this.memorySnapshots.push(snapshot);
      
      // Keep only recent snapshots
      if (this.memorySnapshots.length > this.maxSnapshots) {
        this.memorySnapshots.splice(0, this.memorySnapshots.length - this.maxSnapshots);
      }

      // Analyze for leaks
      this.analyzeMemoryTrend();
    };

    // Track every 30 seconds
    const intervalId = setInterval(trackMemory, 30000);
    this.intervals.add(intervalId);
    
    // Initial snapshot
    trackMemory();
  }

  // Patch global functions to track usage
  patchGlobalFunctions() {
    const detector = this; // Capture reference to the detector instance
    
    // Patch addEventListener
    const originalAddEventListener = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function(type, listener, options) {
      detector.eventListeners.add({ target: this, type, listener, options });
      return originalAddEventListener.call(this, type, listener, options);
    };

    // Patch removeEventListener
    const originalRemoveEventListener = EventTarget.prototype.removeEventListener;
    EventTarget.prototype.removeEventListener = function(type, listener, options) {
      // Find and remove from tracking
      for (const item of detector.eventListeners) {
        if (item.target === this && item.type === type && item.listener === listener) {
          detector.eventListeners.delete(item);
          break;
        }
      }
      return originalRemoveEventListener.call(this, type, listener, options);
    };

    // Patch setInterval
    const originalSetInterval = window.setInterval;
    window.setInterval = (callback, delay, ...args) => {
      const id = originalSetInterval(callback, delay, ...args);
      this.intervals.add(id);
      return id;
    };

    // Patch clearInterval
    const originalClearInterval = window.clearInterval;
    window.clearInterval = (id) => {
      this.intervals.delete(id);
      return originalClearInterval(id);
    };

    // Patch setTimeout
    const originalSetTimeout = window.setTimeout;
    window.setTimeout = (callback, delay, ...args) => {
      const id = originalSetTimeout((...timeoutArgs) => {
        this.timeouts.delete(id);
        return callback(...timeoutArgs);
      }, delay, ...args);
      this.timeouts.add(id);
      return id;
    };

    // Patch clearTimeout
    const originalClearTimeout = window.clearTimeout;
    window.clearTimeout = (id) => {
      this.timeouts.delete(id);
      return originalClearTimeout(id);
    };
  }

  // Setup performance observer for additional metrics
  setupPerformanceObserver() {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            if (entry.entryType === 'measure' || entry.entryType === 'navigation') {
              // Track performance entries that might indicate memory issues
              if (entry.duration > 1000) { // Long tasks
                this.reportPotentialLeak('long_task', {
                  name: entry.name,
                  duration: entry.duration,
                  timestamp: entry.startTime
                });
              }
            }
          });
        });
        
        observer.observe({ entryTypes: ['measure', 'navigation'] });
      } catch (error) {
        console.warn('Performance observer setup failed', error);
      }
    }
  }

  // Analyze memory trends for potential leaks
  analyzeMemoryTrend() {
    if (this.memorySnapshots.length < 5) return;

    const recent = this.memorySnapshots.slice(-5);
    const oldest = recent[0];
    const newest = recent[recent.length - 1];
    
    const heapGrowth = newest.usedJSHeapSize - oldest.usedJSHeapSize;
    const timeSpan = newest.timestamp - oldest.timestamp;
    const growthRate = heapGrowth / (timeSpan / 1000); // bytes per second

    // Check for concerning trends
    if (heapGrowth > this.alertThresholds.heapGrowth) {
      this.reportPotentialLeak('heap_growth', {
        growth: heapGrowth,
        growthRate,
        timeSpan,
        currentHeap: newest.usedJSHeapSize
      });
    }

    if (newest.usedJSHeapSize > this.alertThresholds.retainedSize) {
      this.reportPotentialLeak('high_memory_usage', {
        heapSize: newest.usedJSHeapSize,
        threshold: this.alertThresholds.retainedSize
      });
    }

    if (newest.listenerCount > this.alertThresholds.listenerCount) {
      this.reportPotentialLeak('excessive_listeners', {
        count: newest.listenerCount,
        threshold: this.alertThresholds.listenerCount
      });
    }
  }

  // Setup built-in leak detectors
  setupBuiltInDetectors() {
    // React component leak detector
    this.leakDetectors.set('react_components', {
      name: 'React Components',
      check: () => this.checkReactComponentLeaks(),
      enabled: true
    });

    // DOM node leak detector
    this.leakDetectors.set('dom_nodes', {
      name: 'DOM Nodes',
      check: () => this.checkDOMNodeLeaks(),
      enabled: true
    });

    // Event listener leak detector
    this.leakDetectors.set('event_listeners', {
      name: 'Event Listeners',
      check: () => this.checkEventListenerLeaks(),
      enabled: true
    });

    // Timer leak detector
    this.leakDetectors.set('timers', {
      name: 'Timers',
      check: () => this.checkTimerLeaks(),
      enabled: true
    });
  }

  // Check for React component leaks
  checkReactComponentLeaks() {
    const issues = [];
    const maxComponentInstances = 1000;

    if (this.componentInstances.size > maxComponentInstances) {
      issues.push({
        type: 'excessive_components',
        count: this.componentInstances.size,
        threshold: maxComponentInstances,
        severity: 'high'
      });
    }

    // Check for components that haven't been cleaned up
    const staleThreshold = 5 * 60 * 1000; // 5 minutes
    const now = Date.now();
    let staleCount = 0;

    this.componentInstances.forEach((timestamp, component) => {
      if (now - timestamp > staleThreshold) {
        staleCount++;
      }
    });

    if (staleCount > 50) {
      issues.push({
        type: 'stale_components',
        count: staleCount,
        threshold: 50,
        severity: 'medium'
      });
    }

    return issues;
  }

  // Check for DOM node leaks
  checkDOMNodeLeaks() {
    const issues = [];
    const nodeCount = document.querySelectorAll('*').length;
    const maxNodes = 10000;

    if (nodeCount > maxNodes) {
      issues.push({
        type: 'excessive_dom_nodes',
        count: nodeCount,
        threshold: maxNodes,
        severity: 'high'
      });
    }

    return issues;
  }

  // Check for event listener leaks
  checkEventListenerLeaks() {
    const issues = [];
    
    if (this.eventListeners.size > this.alertThresholds.listenerCount) {
      issues.push({
        type: 'excessive_listeners',
        count: this.eventListeners.size,
        threshold: this.alertThresholds.listenerCount,
        severity: 'medium'
      });
    }

    return issues;
  }

  // Check for timer leaks
  checkTimerLeaks() {
    const issues = [];
    const totalTimers = this.intervals.size + this.timeouts.size;
    const maxTimers = 100;

    if (totalTimers > maxTimers) {
      issues.push({
        type: 'excessive_timers',
        intervals: this.intervals.size,
        timeouts: this.timeouts.size,
        total: totalTimers,
        threshold: maxTimers,
        severity: 'medium'
      });
    }

    return issues;
  }

  // Register React component instance
  registerComponent(componentName, instance) {
    this.componentInstances.set(instance, Date.now());
  }

  // Unregister React component instance
  unregisterComponent(instance) {
    this.componentInstances.delete(instance);
  }

  // Register subscription for tracking
  registerSubscription(subscription) {
    this.subscriptions.add(subscription);
  }

  // Unregister subscription
  unregisterSubscription(subscription) {
    this.subscriptions.delete(subscription);
  }

  // Run all leak detectors
  runLeakDetection() {
    const results = {
      timestamp: Date.now(),
      memorySnapshot: this.getCurrentMemorySnapshot(),
      issues: []
    };

    this.leakDetectors.forEach((detector, key) => {
      if (!detector.enabled) return;

      try {
        const issues = detector.check();
        if (issues.length > 0) {
          results.issues.push({
            detector: key,
            name: detector.name,
            issues
          });
        }
      } catch (error) {
        console.error(`Leak detector ${key} failed:`, error);
      }
    });

    return results;
  }

  // Get current memory snapshot
  getCurrentMemorySnapshot() {
    if (!('memory' in performance)) return null;

    const memory = performance.memory;
    return {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      componentCount: this.componentInstances.size,
      listenerCount: this.eventListeners.size,
      intervalCount: this.intervals.size,
      timeoutCount: this.timeouts.size,
      subscriptionCount: this.subscriptions.size
    };
  }

  // Report potential memory leak
  reportPotentialLeak(type, details) {
    const report = {
      type,
      details,
      timestamp: new Date().toISOString(),
      memorySnapshot: this.getCurrentMemorySnapshot()
    };

    console.warn(`🚨 Potential memory leak detected: ${type}`, details);

    // Send to error tracking
    if (window.errorTracker) {
      window.errorTracker.captureError(`Memory leak: ${type}`, report);
    }

    // Send to performance monitoring
    if (window.performanceMonitor) {
      window.performanceMonitor.recordMetric(`memory_leak_${type}`, 1);
    }
  }

  // Clean up tracked resources
  cleanup() {
    // Clean up intervals
    this.intervals.forEach(id => clearInterval(id));
    this.intervals.clear();

    // Clean up timeouts
    this.timeouts.forEach(id => clearTimeout(id));
    this.timeouts.clear();

    // Clean up subscriptions
    this.subscriptions.forEach(subscription => {
      if (typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    });
    this.subscriptions.clear();

    // Clear component instances
    this.componentInstances.clear();

    // Clear event listeners (note: this doesn't actually remove them from DOM)
    this.eventListeners.clear();

    console.log('🧹 Memory leak detector cleanup completed');
  }

  // Get memory usage report
  getMemoryReport() {
    const snapshot = this.getCurrentMemorySnapshot();
    const trend = this.getMemoryTrend();
    const leakResults = this.runLeakDetection();

    return {
      current: snapshot,
      trend,
      leaks: leakResults,
      recommendations: this.getRecommendations(leakResults)
    };
  }

  // Get memory usage trend
  getMemoryTrend() {
    if (this.memorySnapshots.length < 2) return null;

    const recent = this.memorySnapshots.slice(-10);
    const growth = recent[recent.length - 1].usedJSHeapSize - recent[0].usedJSHeapSize;
    const timeSpan = recent[recent.length - 1].timestamp - recent[0].timestamp;

    return {
      growth,
      timeSpan,
      growthRate: growth / (timeSpan / 1000),
      trend: growth > 0 ? 'increasing' : growth < 0 ? 'decreasing' : 'stable'
    };
  }

  // Get recommendations based on leak detection results
  getRecommendations(leakResults) {
    const recommendations = [];

    leakResults.issues.forEach(issue => {
      issue.issues.forEach(item => {
        switch (item.type) {
          case 'excessive_components':
            recommendations.push('Consider implementing component pooling or virtualization for large lists');
            break;
          case 'excessive_listeners':
            recommendations.push('Ensure event listeners are properly removed in component cleanup');
            break;
          case 'excessive_timers':
            recommendations.push('Clear intervals and timeouts in component unmount or cleanup functions');
            break;
          case 'excessive_dom_nodes':
            recommendations.push('Consider using virtual scrolling or lazy loading for large DOM trees');
            break;
        }
      });
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }

  // Force garbage collection (if available)
  forceGarbageCollection() {
    if (window.gc && typeof window.gc === 'function') {
      window.gc();
      console.log('🗑️ Forced garbage collection');
      return true;
    }
    return false;
  }
}

// Create singleton instance
const memoryLeakDetector = new MemoryLeakDetector();

// Export for use in components
export default memoryLeakDetector;

// Export convenience functions
export const registerComponent = (name, instance) => 
  memoryLeakDetector.registerComponent(name, instance);

export const unregisterComponent = (instance) => 
  memoryLeakDetector.unregisterComponent(instance);

export const registerSubscription = (subscription) => 
  memoryLeakDetector.registerSubscription(subscription);

export const unregisterSubscription = (subscription) => 
  memoryLeakDetector.unregisterSubscription(subscription);

export const getMemoryReport = () => 
  memoryLeakDetector.getMemoryReport();

export const runLeakDetection = () => 
  memoryLeakDetector.runLeakDetection();

// React hooks for component lifecycle and subscription tracking
// Note: These would require React import in a real implementation
// For now, they're commented out to avoid import issues during build
/*
export const useMemoryTracking = (componentName) => {
  const componentRef = React.useRef();
  
  React.useEffect(() => {
    componentRef.current = {};
    memoryLeakDetector.registerComponent(componentName, componentRef.current);
    
    return () => {
      memoryLeakDetector.unregisterComponent(componentRef.current);
    };
  }, [componentName]);
  
  return componentRef.current;
};

export const useTrackedSubscription = (subscriptionFactory, deps = []) => {
  React.useEffect(() => {
    const subscription = subscriptionFactory();
    
    if (subscription) {
      memoryLeakDetector.registerSubscription(subscription);
      
      return () => {
        memoryLeakDetector.unregisterSubscription(subscription);
        if (typeof subscription.unsubscribe === 'function') {
          subscription.unsubscribe();
        }
      };
    }
  }, deps);
};
*/