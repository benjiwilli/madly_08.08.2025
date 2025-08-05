// API failure graceful degradation utilities
class ApiFailureDegradation {
  constructor() {
    this.fallbackData = new Map();
    this.fallbackStrategies = new Map();
    this.serviceStatus = new Map();
    this.retryQueues = new Map();
    this.offlineMode = false;
    
    this.setupNetworkListeners();
    this.initializeServiceStatus();
  }

  // Initialize service status tracking
  initializeServiceStatus() {
    const services = [
      'auth',
      'deals',
      'portfolio',
      'analytics',
      'ai',
      'notifications',
      'uploads',
      'search'
    ];

    services.forEach(service => {
      this.serviceStatus.set(service, {
        available: true,
        lastCheck: new Date(),
        failureCount: 0,
        maxFailures: 3,
        retryAfter: null
      });
    });
  }

  // Setup network connectivity listeners
  setupNetworkListeners() {
    if ('navigator' in window && 'onLine' in navigator) {
      window.addEventListener('online', () => {
        this.handleNetworkRestore();
      });

      window.addEventListener('offline', () => {
        this.handleNetworkLoss();
      });

      this.offlineMode = !navigator.onLine;
    }
  }

  // Handle network connectivity restoration
  handleNetworkRestore() {
    console.log('🌐 Network connectivity restored');
    this.offlineMode = false;
    
    // Reset service status
    this.serviceStatus.forEach((status, service) => {
      status.available = true;
      status.failureCount = 0;
      status.retryAfter = null;
    });

    // Process retry queues
    this.processRetryQueues();
  }

  // Handle network connectivity loss
  handleNetworkLoss() {
    console.log('📵 Network connectivity lost - entering offline mode');
    this.offlineMode = true;
    
    // Mark all services as unavailable
    this.serviceStatus.forEach((status, service) => {
      status.available = false;
    });
  }

  // Register fallback strategy for a service
  registerFallbackStrategy(service, strategy) {
    this.fallbackStrategies.set(service, strategy);
  }

  // Register fallback data for a service/endpoint
  registerFallbackData(key, data, ttl = 30 * 60 * 1000) { // 30 minutes default
    this.fallbackData.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  // Check if service is available
  isServiceAvailable(service) {
    if (this.offlineMode) return false;
    
    const status = this.serviceStatus.get(service);
    if (!status) return true; // Unknown service, assume available
    
    // Check if service is in retry timeout
    if (status.retryAfter && Date.now() < status.retryAfter) {
      return false;
    }
    
    return status.available;
  }

  // Mark service as failed
  markServiceFailed(service, error = null) {
    const status = this.serviceStatus.get(service);
    if (!status) return;
    
    status.failureCount++;
    status.lastCheck = new Date();
    
    if (status.failureCount >= status.maxFailures) {
      status.available = false;
      // Exponential backoff: 1min, 2min, 4min, 8min, etc.
      const backoffMinutes = Math.min(Math.pow(2, status.failureCount - status.maxFailures), 60);
      status.retryAfter = Date.now() + (backoffMinutes * 60 * 1000);
      
      console.warn(`🚨 Service ${service} marked as unavailable for ${backoffMinutes} minutes`);
    }
    
    // Log the failure
    if (window.errorTracker) {
      window.errorTracker.captureError(`Service failure: ${service}`, {
        error: error?.message,
        failureCount: status.failureCount,
        retryAfter: status.retryAfter
      });
    }
  }

  // Mark service as recovered
  markServiceRecovered(service) {
    const status = this.serviceStatus.get(service);
    if (!status) return;
    
    status.available = true;
    status.failureCount = 0;
    status.retryAfter = null;
    status.lastCheck = new Date();
    
    console.log(`✅ Service ${service} recovered`);
  }

  // Execute API call with graceful degradation
  async executeWithDegradation(apiCall, options = {}) {
    const {
      service = 'unknown',
      fallbackKey = null,
      fallbackData = null,
      retryOnFailure = true,
      useCache = true
    } = options;

    // Check if service is available
    if (!this.isServiceAvailable(service)) {
      return this.handleServiceUnavailable(service, fallbackKey, fallbackData);
    }

    try {
      // Execute the API call
      const result = await apiCall();
      
      // Mark service as recovered if it was previously failed
      if (this.serviceStatus.get(service)?.failureCount > 0) {
        this.markServiceRecovered(service);
      }
      
      // Cache successful response as fallback data
      if (fallbackKey && useCache) {
        this.registerFallbackData(fallbackKey, result);
      }
      
      return {
        success: true,
        data: result,
        source: 'api'
      };
      
    } catch (error) {
      console.warn(`API call failed for service ${service}:`, error.message);
      
      // Mark service as failed
      this.markServiceFailed(service, error);
      
      // Queue for retry if requested
      if (retryOnFailure) {
        this.queueForRetry(service, apiCall, options);
      }
      
      // Try fallback strategies
      const fallbackResult = await this.handleServiceUnavailable(service, fallbackKey, fallbackData);
      
      if (fallbackResult.success) {
        return fallbackResult;
      }
      
      // If all fallback strategies fail, throw the original error
      throw error;
    }
  }

  // Handle service unavailable scenario
  async handleServiceUnavailable(service, fallbackKey, fallbackData) {
    console.log(`🔄 Service ${service} unavailable, trying fallback strategies`);

    // Strategy 1: Try registered fallback strategy
    const strategy = this.fallbackStrategies.get(service);
    if (strategy && typeof strategy === 'function') {
      try {
        const result = await strategy();
        return {
          success: true,
          data: result,
          source: 'fallback_strategy'
        };
      } catch (error) {
        console.warn(`Fallback strategy failed for ${service}:`, error.message);
      }
    }

    // Strategy 2: Try cached fallback data
    if (fallbackKey) {
      const cached = this.getFallbackData(fallbackKey);
      if (cached) {
        return {
          success: true,
          data: cached,
          source: 'cache'
        };
      }
    }

    // Strategy 3: Use provided fallback data
    if (fallbackData !== null) {
      return {
        success: true,
        data: fallbackData,
        source: 'static_fallback'
      };
    }

    // Strategy 4: Use service-specific defaults
    const defaultData = this.getServiceDefaults(service);
    if (defaultData !== null) {
      return {
        success: true,
        data: defaultData,
        source: 'service_defaults'
      };
    }

    return {
      success: false,
      error: `No fallback available for service ${service}`,
      source: 'none'
    };
  }

  // Get fallback data from cache
  getFallbackData(key) {
    const cached = this.fallbackData.get(key);
    if (!cached) return null;
    
    // Check if data is still valid
    if (Date.now() > cached.timestamp + cached.ttl) {
      this.fallbackData.delete(key);
      return null;
    }
    
    return cached.data;
  }

  // Get service-specific default data
  getServiceDefaults(service) {
    const defaults = {
      deals: [],
      portfolio: [],
      analytics: {
        metrics: {},
        charts: [],
        kpis: []
      },
      notifications: [],
      search: {
        results: [],
        suggestions: []
      },
      ai: {
        available: false,
        message: 'AI services temporarily unavailable'
      }
    };

    return defaults[service] || null;
  }

  // Queue API call for retry
  queueForRetry(service, apiCall, options) {
    if (!this.retryQueues.has(service)) {
      this.retryQueues.set(service, []);
    }
    
    const queue = this.retryQueues.get(service);
    queue.push({
      apiCall,
      options,
      timestamp: Date.now(),
      attempts: 0,
      maxAttempts: 3
    });
  }

  // Process retry queues when service becomes available
  async processRetryQueues() {
    for (const [service, queue] of this.retryQueues.entries()) {
      if (!this.isServiceAvailable(service) || queue.length === 0) {
        continue;
      }
      
      console.log(`🔄 Processing ${queue.length} queued requests for ${service}`);
      
      const processedItems = [];
      
      for (const item of queue) {
        try {
          await item.apiCall();
          processedItems.push(item);
          console.log(`✅ Retry successful for ${service}`);
        } catch (error) {
          item.attempts++;
          
          if (item.attempts >= item.maxAttempts) {
            processedItems.push(item);
            console.warn(`❌ Max retry attempts reached for ${service}`);
          }
        }
      }
      
      // Remove processed items from queue
      const remainingQueue = queue.filter(item => !processedItems.includes(item));
      this.retryQueues.set(service, remainingQueue);
    }
  }

  // Get system status summary
  getSystemStatus() {
    const status = {
      online: !this.offlineMode,
      services: {},
      queuedRequests: 0
    };

    this.serviceStatus.forEach((serviceStatus, service) => {
      status.services[service] = {
        available: serviceStatus.available,
        failureCount: serviceStatus.failureCount,
        lastCheck: serviceStatus.lastCheck,
        retryAfter: serviceStatus.retryAfter
      };
    });

    this.retryQueues.forEach((queue) => {
      status.queuedRequests += queue.length;
    });

    return status;
  }

  // Health check for all services
  async performHealthCheck() {
    const results = {};
    
    for (const [service, status] of this.serviceStatus.entries()) {
      if (!status.available && status.retryAfter && Date.now() < status.retryAfter) {
        results[service] = { healthy: false, reason: 'in_timeout' };
        continue;
      }
      
      try {
        // Perform service-specific health check
        const isHealthy = await this.checkServiceHealth(service);
        
        if (isHealthy) {
          this.markServiceRecovered(service);
          results[service] = { healthy: true };
        } else {
          this.markServiceFailed(service);
          results[service] = { healthy: false, reason: 'health_check_failed' };
        }
      } catch (error) {
        this.markServiceFailed(service, error);
        results[service] = { 
          healthy: false, 
          reason: 'health_check_error',
          error: error.message 
        };
      }
    }
    
    return results;
  }

  // Service-specific health checks
  async checkServiceHealth(service) {
    const healthChecks = {
      auth: () => fetch('/api/auth/health', { method: 'HEAD' }),
      deals: () => fetch('/api/deals/health', { method: 'HEAD' }),
      portfolio: () => fetch('/api/portfolio/health', { method: 'HEAD' }),
      analytics: () => fetch('/api/analytics/health', { method: 'HEAD' }),
      ai: () => fetch('/api/ai/health', { method: 'HEAD' }),
      notifications: () => fetch('/api/notifications/health', { method: 'HEAD' }),
      uploads: () => fetch('/api/uploads/health', { method: 'HEAD' }),
      search: () => fetch('/api/search/health', { method: 'HEAD' })
    };

    const healthCheck = healthChecks[service];
    if (!healthCheck) return true; // Unknown service, assume healthy
    
    try {
      const response = await healthCheck();
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  // Clear expired fallback data
  clearExpiredFallbackData() {
    const now = Date.now();
    const expired = [];
    
    this.fallbackData.forEach((cached, key) => {
      if (now > cached.timestamp + cached.ttl) {
        expired.push(key);
      }
    });
    
    expired.forEach(key => this.fallbackData.delete(key));
    
    if (expired.length > 0) {
      console.log(`🧹 Cleared ${expired.length} expired fallback data entries`);
    }
  }

  // Start periodic maintenance
  startMaintenance() {
    // Health check every 5 minutes
    setInterval(() => {
      this.performHealthCheck();
    }, 5 * 60 * 1000);

    // Clear expired data every 10 minutes
    setInterval(() => {
      this.clearExpiredFallbackData();
    }, 10 * 60 * 1000);

    // Process retry queues every minute
    setInterval(() => {
      this.processRetryQueues();
    }, 60 * 1000);
  }
}

// Create singleton instance
const apiFailureDegradation = new ApiFailureDegradation();

// Start maintenance
apiFailureDegradation.startMaintenance();

// Export for use in components
export default apiFailureDegradation;

// Export convenience functions
export const executeWithDegradation = (apiCall, options) => 
  apiFailureDegradation.executeWithDegradation(apiCall, options);

export const registerFallbackStrategy = (service, strategy) => 
  apiFailureDegradation.registerFallbackStrategy(service, strategy);

export const registerFallbackData = (key, data, ttl) => 
  apiFailureDegradation.registerFallbackData(key, data, ttl);

export const isServiceAvailable = (service) => 
  apiFailureDegradation.isServiceAvailable(service);

export const getSystemStatus = () => 
  apiFailureDegradation.getSystemStatus();

// Higher-order function for API calls
export const withDegradation = (service, fallbackKey = null) => {
  return (apiCall, fallbackData = null) => {
    return apiFailureDegradation.executeWithDegradation(apiCall, {
      service,
      fallbackKey,
      fallbackData
    });
  };
};

// React hook for API calls with degradation
export const useApiWithDegradation = (service) => {
  return {
    execute: (apiCall, options = {}) => 
      apiFailureDegradation.executeWithDegradation(apiCall, { service, ...options }),
    isAvailable: () => apiFailureDegradation.isServiceAvailable(service),
    getStatus: () => apiFailureDegradation.getSystemStatus().services[service]
  };
};