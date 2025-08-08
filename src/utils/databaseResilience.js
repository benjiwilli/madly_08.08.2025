// Database connection resilience and reliability utilities
class DatabaseResilience {
  constructor() {
    // In development, optionally skip periodic health checks to avoid noisy console output
    this.skipHealthChecks = Boolean(
      (typeof import.meta !== 'undefined' && (import.meta.env?.VITE_SKIP_DB_HEALTHCHECK === 'true' || import.meta.env?.DEV === true))
    );
    this.connectionState = {
      isConnected: false,
      lastConnected: null,
      lastError: null,
      retryCount: 0,
      maxRetries: 5,
      retryDelayMs: 1000,
      backoffMultiplier: 2
    };
    
    this.operations = new Map(); // Track pending operations
    this.circuitBreaker = {
      isOpen: false,
      failures: 0,
      threshold: 5,
      timeout: 30000, // 30 seconds
      lastFailure: null
    };
    
    this.healthCheck = {
      interval: null,
      frequency: 30000 // 30 seconds
    };
    
    this.listeners = new Set();
  }

  // Initialize database resilience monitoring
  init(supabaseClient) {
    this.client = supabaseClient;
    if (!this.skipHealthChecks) {
      this.startHealthCheck();
    } else {
      // Dev note: health checks skipped in development to reduce console noise
      try { console.log('🧪 Dev mode: DB health checks skipped'); } catch {}
    }
    this.setupConnectionMonitoring();
    console.log('🛡️ Database resilience initialized');
  }

  // Setup connection monitoring
  setupConnectionMonitoring() {
    if (!this.client) return;

    // Monitor network connectivity
    if ('navigator' in window && 'onLine' in navigator) {
      window.addEventListener('online', () => {
        console.log('📶 Network connection restored');
        this.handleConnectionRestore();
      });

      window.addEventListener('offline', () => {
        console.log('📵 Network connection lost');
        this.handleConnectionLoss();
      });
    }

    // Setup periodic connection validation
    this.validateConnection();
  }

  // Start health check monitoring
  startHealthCheck() {
    if (this.skipHealthChecks) return;
    if (this.healthCheck.interval) {
      clearInterval(this.healthCheck.interval);
    }

    this.healthCheck.interval = setInterval(() => {
      this.performHealthCheck();
    }, this.healthCheck.frequency);
  }

  // Perform database health check
  async performHealthCheck() {
  if (this.skipHealthChecks || !this.client || this.circuitBreaker.isOpen) {
      return false;
    }

    try {
      // Simple health check query
  const { error } = await this.client
        .from('health_check')
        .select('count')
        .limit(1);

      if (error && error.code !== 'PGRST116') { // PGRST116 = table not found, which is OK
        throw error;
      }

      this.handleHealthCheckSuccess();
      return true;
    } catch (error) {
      this.handleHealthCheckFailure(error);
      return false;
    }
  }

  // Handle successful health check
  handleHealthCheckSuccess() {
    const wasDisconnected = !this.connectionState.isConnected;
    
    this.connectionState.isConnected = true;
    this.connectionState.lastConnected = new Date();
    this.connectionState.retryCount = 0;
    this.connectionState.lastError = null;

    // Reset circuit breaker
    this.circuitBreaker.failures = 0;
    this.circuitBreaker.isOpen = false;

    if (wasDisconnected) {
      this.notifyListeners('connection_restored');
      console.log('✅ Database connection restored');
    }
  }

  // Handle health check failure
  handleHealthCheckFailure(error) {
  if (this.skipHealthChecks) return; // avoid logging when checks are disabled
    this.connectionState.isConnected = false;
    this.connectionState.lastError = error;
    this.connectionState.retryCount++;

    // Update circuit breaker
    this.circuitBreaker.failures++;
    this.circuitBreaker.lastFailure = new Date();

    if (this.circuitBreaker.failures >= this.circuitBreaker.threshold) {
      this.circuitBreaker.isOpen = true;
      console.warn('🚨 Database circuit breaker opened');
      this.notifyListeners('circuit_breaker_open');
    }

    this.notifyListeners('connection_lost', { error });
    console.error('❌ Database health check failed:', error.message);
  }

  // Validate connection with backoff retry
  async validateConnection() {
    if (this.circuitBreaker.isOpen) {
      const timeSinceLastFailure = Date.now() - this.circuitBreaker.lastFailure?.getTime();
      if (timeSinceLastFailure < this.circuitBreaker.timeout) {
        return false;
      }
      // Reset circuit breaker after timeout
      this.circuitBreaker.isOpen = false;
      this.circuitBreaker.failures = 0;
    }

    return await this.performHealthCheck();
  }

  // Execute database operation with resilience
  async executeWithResilience(operation, options = {}) {
    const {
      maxRetries = this.connectionState.maxRetries,
      retryDelay = this.connectionState.retryDelayMs,
      timeout = 10000,
      fallback = null
    } = options;

    // Check circuit breaker
    if (this.circuitBreaker.isOpen) {
      const error = new Error('Database circuit breaker is open');
      error.code = 'CIRCUIT_BREAKER_OPEN';
      
      if (fallback) {
        console.warn('🔄 Using fallback due to circuit breaker');
        return await fallback();
      }
      
      throw error;
    }

    const operationId = `op_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    this.operations.set(operationId, { start: Date.now(), operation: operation.name });

    let attempt = 0;
    let lastError = null;

    while (attempt < maxRetries) {
      try {
        // Add timeout to operation
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Operation timeout')), timeout);
        });

        const result = await Promise.race([
          operation(),
          timeoutPromise
        ]);

        // Operation succeeded
        this.operations.delete(operationId);
        this.handleOperationSuccess();
        return result;

      } catch (error) {
        lastError = error;
        attempt++;

        // Check if error is retryable
        if (!this.isRetryableError(error) || attempt >= maxRetries) {
          break;
        }

        // Calculate backoff delay
        const delay = retryDelay * Math.pow(this.connectionState.backoffMultiplier, attempt - 1);
        const jitter = Math.random() * 0.1 * delay; // Add 10% jitter
        
        console.warn(`🔄 Retrying database operation (${attempt}/${maxRetries}) in ${Math.round(delay + jitter)}ms`);
        
        await new Promise(resolve => setTimeout(resolve, delay + jitter));
      }
    }

    // All retries exhausted
    this.operations.delete(operationId);
    this.handleOperationFailure(lastError);

    if (fallback) {
      console.warn('🔄 Using fallback after retry exhaustion');
      return await fallback();
    }

    throw lastError;
  }

  // Check if error is retryable
  isRetryableError(error) {
    if (!error) return false;

    const retryableCodes = [
      'ECONNRESET',
      'ENOTFOUND', 
      'ECONNREFUSED',
      'ETIMEDOUT',
      'EAI_AGAIN',
      '08000', // PostgreSQL connection exception
      '08003', // PostgreSQL connection does not exist
      '08006', // PostgreSQL connection failure
      '57P01', // PostgreSQL admin shutdown
      '57P02', // PostgreSQL crash shutdown
      '57P03'  // PostgreSQL cannot connect now
    ];

    const retryableHttpCodes = [408, 429, 500, 502, 503, 504];
    const retryableMessages = [
      'network error',
      'connection timeout',
      'fetch failed',
      'load balancer error',
      'temporarily unavailable'
    ];

    // Check error code
    if (error.code && retryableCodes.includes(error.code)) {
      return true;
    }

    // Check HTTP status
    if (error.status && retryableHttpCodes.includes(error.status)) {
      return true;
    }

    // Check error message
    const message = error.message?.toLowerCase() || '';
    if (retryableMessages.some(msg => message.includes(msg))) {
      return true;
    }

    return false;
  }

  // Handle successful operation
  handleOperationSuccess() {
    // Reset connection state on successful operation
    if (!this.connectionState.isConnected) {
      this.connectionState.isConnected = true;
      this.connectionState.lastConnected = new Date();
      this.connectionState.retryCount = 0;
    }
  }

  // Handle failed operation
  handleOperationFailure(error) {
    this.connectionState.lastError = error;
    this.circuitBreaker.failures++;
    
    if (this.circuitBreaker.failures >= this.circuitBreaker.threshold) {
      this.circuitBreaker.isOpen = true;
      this.circuitBreaker.lastFailure = new Date();
    }
  }

  // Handle connection restoration
  handleConnectionRestore() {
    this.connectionState.isConnected = true;
    this.connectionState.lastConnected = new Date();
    this.connectionState.retryCount = 0;
    
    // Reset circuit breaker
    this.circuitBreaker.isOpen = false;
    this.circuitBreaker.failures = 0;
    
    this.notifyListeners('connection_restored');
  }

  // Handle connection loss
  handleConnectionLoss() {
    this.connectionState.isConnected = false;
    this.notifyListeners('connection_lost');
  }

  // Graceful degradation for read operations
  async safeQuery(query, fallbackData = null) {
    try {
      return await this.executeWithResilience(query, {
        fallback: fallbackData ? () => Promise.resolve(fallbackData) : null
      });
    } catch (error) {
      console.warn('🔄 Query failed, using fallback data:', error.message);
      return fallbackData;
    }
  }

  // Queue write operations during outages
  async safeMutation(mutation, options = {}) {
    const { queueOnFailure = true } = options;
    
    try {
      return await this.executeWithResilience(mutation);
    } catch (error) {
      if (queueOnFailure && this.shouldQueueOperation(error)) {
        return this.queueOperation(mutation, 'mutation');
      }
      throw error;
    }
  }

  // Check if operation should be queued
  shouldQueueOperation(error) {
    return this.circuitBreaker.isOpen || 
           !navigator.onLine || 
           this.isRetryableError(error);
  }

  // Queue operation for later execution
  queueOperation(operation, type) {
    // This is a simplified version - in production you'd want to use IndexedDB
    const queuedOps = JSON.parse(localStorage.getItem('madlab_queued_ops') || '[]');
    
    queuedOps.push({
      id: `${type}_${Date.now()}`,
      type,
      timestamp: new Date().toISOString(),
      // Note: Cannot serialize functions, would need different approach in production
      operation: operation.toString()
    });
    
    localStorage.setItem('madlab_queued_ops', JSON.stringify(queuedOps));
    
    console.log('📝 Operation queued for later execution');
    return { queued: true, id: queuedOps[queuedOps.length - 1].id };
  }

  // Process queued operations
  async processQueuedOperations() {
    if (!this.connectionState.isConnected) return;
    
    const queuedOps = JSON.parse(localStorage.getItem('madlab_queued_ops') || '[]');
    
    if (queuedOps.length === 0) return;
    
    console.log(`🔄 Processing ${queuedOps.length} queued operations`);
    
    const processedIds = [];
    
    for (const op of queuedOps) {
      try {
        // In production, you'd reconstruct and execute the actual operation
        console.log(`Processing queued operation: ${op.id}`);
        processedIds.push(op.id);
      } catch (error) {
        console.error(`Failed to process queued operation ${op.id}:`, error);
      }
    }
    
    // Remove processed operations
    const remaining = queuedOps.filter(op => !processedIds.includes(op.id));
    localStorage.setItem('madlab_queued_ops', JSON.stringify(remaining));
  }

  // Add connection state listener
  onConnectionChange(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  // Notify listeners of connection state changes
  notifyListeners(event, data = {}) {
    this.listeners.forEach(callback => {
      try {
        callback(event, { ...data, connectionState: this.getConnectionState() });
      } catch (error) {
        console.error('Connection listener error:', error);
      }
    });
  }

  // Get current connection state
  getConnectionState() {
    return {
      ...this.connectionState,
      circuitBreakerOpen: this.circuitBreaker.isOpen,
      pendingOperations: this.operations.size,
      queuedOperations: JSON.parse(localStorage.getItem('madlab_queued_ops') || '[]').length
    };
  }

  // Destroy resilience manager
  destroy() {
    if (this.healthCheck.interval) {
      clearInterval(this.healthCheck.interval);
    }
    
    this.operations.clear();
    this.listeners.clear();
    
    console.log('🛡️ Database resilience destroyed');
  }
}

// Create singleton instance
const databaseResilience = new DatabaseResilience();

// Export for use in components
export default databaseResilience;

// Export convenience functions
export const executeWithResilience = (operation, options) => 
  databaseResilience.executeWithResilience(operation, options);

export const safeQuery = (query, fallbackData) => 
  databaseResilience.safeQuery(query, fallbackData);

export const safeMutation = (mutation, options) => 
  databaseResilience.safeMutation(mutation, options);

export const onConnectionChange = (callback) => 
  databaseResilience.onConnectionChange(callback);

export const getConnectionState = () => 
  databaseResilience.getConnectionState();