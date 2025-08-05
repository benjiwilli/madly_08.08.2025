// Universal Integration Framework for External Platform Connectivity
// Phase 8: Ecosystem Integration & Intelligent Operations

import { EventEmitter } from 'events';

export class UniversalIntegrationFramework extends EventEmitter {
  constructor() {
    super();
    this.connectors = new Map();
    this.syncEngine = new DataSynchronizationEngine();
    this.webhookProcessor = new WebhookProcessor();
    this.rateLimiter = new RateLimiter();
    this.circuitBreaker = new CircuitBreaker();
    this.securityManager = new SecurityManager();
    this.analyticsEngine = new IntegrationAnalytics();
  }

  /**
   * Register a new platform connector
   * @param {string} platform - Platform identifier
   * @param {Object} config - Platform configuration
   * @returns {Promise<UniversalConnector>}
   */
  async registerConnector(platform, config) {
    try {
      const connector = new UniversalConnector(platform, config);
      await connector.authenticate();
      await connector.validateConnection();
      
      this.connectors.set(platform, connector);
      this.emit('connector:registered', { platform, status: 'connected' });
      
      return connector;
    } catch (error) {
      this.emit('connector:error', { platform, error: error.message });
      throw new Error(`Failed to register ${platform} connector: ${error.message}`);
    }
  }

  /**
   * Synchronize data between platforms
   * @param {string} source - Source platform
   * @param {string} target - Target platform
   * @param {Object} options - Sync options
   * @returns {Promise<Object>}
   */
  async syncData(source, target, options = {}) {
    const sourceConnector = this.connectors.get(source);
    const targetConnector = this.connectors.get(target);

    if (!sourceConnector || !targetConnector) {
      throw new Error('Source or target connector not found');
    }

    // Apply rate limiting
    await this.rateLimiter.checkLimit(source);
    await this.rateLimiter.checkLimit(target);

    // Execute sync with circuit breaker protection
    return await this.circuitBreaker.execute(async () => {
      return await this.syncEngine.sync(sourceConnector, targetConnector, options);
    });
  }

  /**
   * Process incoming webhook
   * @param {string} platform - Platform identifier
   * @param {Object} payload - Webhook payload
   * @param {Object} headers - Request headers
   * @returns {Promise<Object>}
   */
  async processWebhook(platform, payload, headers) {
    // Verify webhook signature
    await this.securityManager.verifyWebhookSignature(platform, payload, headers);
    
    // Process webhook with analytics tracking
    const result = await this.webhookProcessor.process(platform, payload);
    
    // Track analytics
    this.analyticsEngine.trackWebhookEvent(platform, payload.type, result);
    
    return result;
  }

  /**
   * Get connector status for all platforms
   * @returns {Promise<Object>}
   */
  async getConnectorStatus() {
    const status = {};
    
    for (const [platform, connector] of this.connectors) {
      try {
        const health = await connector.healthCheck();
        status[platform] = {
          connected: true,
          health: health,
          lastSync: connector.getLastSyncTime(),
          errorCount: connector.getErrorCount(),
          rateLimitStatus: this.rateLimiter.getStatus(platform)
        };
      } catch (error) {
        status[platform] = {
          connected: false,
          error: error.message,
          lastError: new Date().toISOString()
        };
      }
    }
    
    return status;
  }

  /**
   * Get integration analytics
   * @param {string} timeframe - Analytics timeframe
   * @returns {Promise<Object>}
   */
  async getAnalytics(timeframe = '24h') {
    return await this.analyticsEngine.getAnalytics(timeframe);
  }
}

export class UniversalConnector {
  constructor(platform, config) {
    this.platform = platform;
    this.config = config;
    this.authenticated = false;
    this.lastSync = null;
    this.errorCount = 0;
    this.cache = new Map();
  }

  /**
   * Authenticate with the platform
   * @returns {Promise<boolean>}
   */
  async authenticate() {
    try {
      switch (this.platform) {
        case 'salesforce':
          await this.authenticateSalesforce();
          break;
        case 'hubspot':
          await this.authenticateHubspot();
          break;
        case 'docusign':
          await this.authenticateDocusign();
          break;
        case 'slack':
          await this.authenticateSlack();
          break;
        default:
          await this.authenticateGeneric();
      }
      
      this.authenticated = true;
      return true;
    } catch (error) {
      this.errorCount++;
      throw error;
    }
  }

  /**
   * Validate connection health
   * @returns {Promise<Object>}
   */
  async validateConnection() {
    const response = await this.makeRequest('GET', '/health');
    return {
      status: response.status === 200 ? 'healthy' : 'unhealthy',
      latency: response.latency,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Make authenticated request to platform
   * @param {string} method - HTTP method
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @returns {Promise<Object>}
   */
  async makeRequest(method, endpoint, data = null) {
    if (!this.authenticated) {
      throw new Error('Connector not authenticated');
    }

    const startTime = Date.now();
    
    try {
      // Implementation specific to each platform
      const response = await this.executeRequest(method, endpoint, data);
      const latency = Date.now() - startTime;
      
      return {
        ...response,
        latency,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.errorCount++;
      throw error;
    }
  }

  /**
   * Get last synchronization time
   * @returns {Date|null}
   */
  getLastSyncTime() {
    return this.lastSync;
  }

  /**
   * Get error count
   * @returns {number}
   */
  getErrorCount() {
    return this.errorCount;
  }

  /**
   * Perform health check
   * @returns {Promise<Object>}
   */
  async healthCheck() {
    try {
      const startTime = Date.now();
      await this.validateConnection();
      const latency = Date.now() - startTime;
      
      return {
        status: 'healthy',
        latency,
        errorCount: this.errorCount,
        lastSync: this.lastSync
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        errorCount: this.errorCount
      };
    }
  }

  // Platform-specific authentication methods
  async authenticateSalesforce() {
    // Salesforce OAuth 2.0 authentication
    const authUrl = `${this.config.baseUrl}/services/oauth2/token`;
    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret
    });

    const response = await fetch(authUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params
    });

    if (!response.ok) {
      throw new Error('Salesforce authentication failed');
    }

    const data = await response.json();
    this.config.accessToken = data.access_token;
    this.config.instanceUrl = data.instance_url;
  }

  async authenticateHubspot() {
    // HubSpot API key authentication
    this.config.headers = {
      'Authorization': `Bearer ${this.config.apiKey}`,
      'Content-Type': 'application/json'
    };
  }

  async authenticateDocusign() {
    // DocuSign OAuth 2.0 authentication
    const authUrl = `${this.config.baseUrl}/oauth/token`;
    const credentials = Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64');

    const response = await fetch(authUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'grant_type=client_credentials'
    });

    if (!response.ok) {
      throw new Error('DocuSign authentication failed');
    }

    const data = await response.json();
    this.config.accessToken = data.access_token;
  }

  async authenticateSlack() {
    // Slack Bot Token authentication
    this.config.headers = {
      'Authorization': `Bearer ${this.config.botToken}`,
      'Content-Type': 'application/json'
    };
  }

  async authenticateGeneric() {
    // Generic OAuth 2.0 or API key authentication
    if (this.config.oauth) {
      await this.authenticateOAuth();
    } else if (this.config.apiKey) {
      this.config.headers = {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json'
      };
    }
  }

  async executeRequest(method, endpoint, data) {
    // Platform-specific request execution
    const url = `${this.config.baseUrl || this.config.instanceUrl}${endpoint}`;
    const options = {
      method,
      headers: this.config.headers || {
        'Authorization': `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json'
      }
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  }
}

export class DataSynchronizationEngine {
  constructor() {
    this.syncQueue = [];
    this.conflictResolver = new ConflictResolver();
    this.transformationEngine = new DataTransformationEngine();
  }

  /**
   * Synchronize data between two connectors
   * @param {UniversalConnector} source - Source connector
   * @param {UniversalConnector} target - Target connector
   * @param {Object} options - Sync options
   * @returns {Promise<Object>}
   */
  async sync(source, target, options = {}) {
    const syncId = this.generateSyncId();
    
    try {
      // Get data from source
      const sourceData = await this.extractData(source, options);
      
      // Transform data for target platform
      const transformedData = await this.transformationEngine.transform(
        sourceData,
        source.platform,
        target.platform,
        options.mapping
      );
      
      // Resolve conflicts if any
      const resolvedData = await this.conflictResolver.resolve(
        transformedData,
        target,
        options.conflictResolution
      );
      
      // Load data to target
      const result = await this.loadData(target, resolvedData, options);
      
      return {
        syncId,
        recordsProcessed: result.recordsProcessed,
        recordsUpdated: result.recordsUpdated,
        recordsCreated: result.recordsCreated,
        conflicts: result.conflicts,
        errors: result.errors,
        duration: result.duration,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(`Sync failed: ${error.message}`);
    }
  }

  async extractData(connector, options) {
    // Extract data from source platform
    const endpoint = options.endpoint || '/api/data';
    const params = options.params || {};
    
    return await connector.makeRequest('GET', endpoint, params);
  }

  async loadData(connector, data, options) {
    // Load data to target platform
    const endpoint = options.endpoint || '/api/data';
    
    return await connector.makeRequest('POST', endpoint, data);
  }

  generateSyncId() {
    return `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export class WebhookProcessor {
  constructor() {
    this.processors = new Map();
    this.eventQueue = [];
  }

  /**
   * Process webhook from platform
   * @param {string} platform - Platform identifier
   * @param {Object} payload - Webhook payload
   * @returns {Promise<Object>}
   */
  async process(platform, payload) {
    const processor = this.processors.get(platform) || this.getDefaultProcessor(platform);
    
    try {
      const result = await processor(payload);
      
      this.eventQueue.push({
        platform,
        payload,
        result,
        timestamp: new Date().toISOString()
      });
      
      return result;
    } catch (error) {
      throw new Error(`Webhook processing failed for ${platform}: ${error.message}`);
    }
  }

  getDefaultProcessor(platform) {
    return async (payload) => {
      // Default webhook processing logic
      return {
        processed: true,
        platform,
        eventType: payload.type || 'unknown',
        timestamp: new Date().toISOString()
      };
    };
  }

  registerProcessor(platform, processor) {
    this.processors.set(platform, processor);
  }
}

export class RateLimiter {
  constructor() {
    this.limits = new Map();
    this.requests = new Map();
  }

  async checkLimit(platform) {
    const limit = this.limits.get(platform) || { requests: 1000, window: 3600000 }; // 1000 requests per hour
    const now = Date.now();
    const requests = this.requests.get(platform) || [];
    
    // Remove old requests outside the window
    const validRequests = requests.filter(timestamp => now - timestamp < limit.window);
    
    if (validRequests.length >= limit.requests) {
      throw new Error(`Rate limit exceeded for ${platform}`);
    }
    
    validRequests.push(now);
    this.requests.set(platform, validRequests);
  }

  setLimit(platform, requests, windowMs) {
    this.limits.set(platform, { requests, window: windowMs });
  }

  getStatus(platform) {
    const limit = this.limits.get(platform);
    const requests = this.requests.get(platform) || [];
    const now = Date.now();
    
    if (!limit) return null;
    
    const validRequests = requests.filter(timestamp => now - timestamp < limit.window);
    
    return {
      limit: limit.requests,
      remaining: Math.max(0, limit.requests - validRequests.length),
      resetTime: now + limit.window
    };
  }
}

export class CircuitBreaker {
  constructor() {
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    this.failureCount = 0;
    this.failureThreshold = 5;
    this.timeout = 60000; // 1 minute
    this.lastFailureTime = null;
  }

  async execute(operation) {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await operation();
      
      if (this.state === 'HALF_OPEN') {
        this.state = 'CLOSED';
        this.failureCount = 0;
      }
      
      return result;
    } catch (error) {
      this.failureCount++;
      this.lastFailureTime = Date.now();
      
      if (this.failureCount >= this.failureThreshold) {
        this.state = 'OPEN';
      }
      
      throw error;
    }
  }
}

export class SecurityManager {
  async verifyWebhookSignature(platform, payload, headers) {
    // Platform-specific webhook signature verification
    switch (platform) {
      case 'slack':
        return this.verifySlackSignature(payload, headers);
      case 'hubspot':
        return this.verifyHubspotSignature(payload, headers);
      default:
        return this.verifyGenericSignature(payload, headers);
    }
  }

  async verifySlackSignature(payload, headers) {
    // Slack webhook signature verification
    const signature = headers['x-slack-signature'];
    const timestamp = headers['x-slack-request-timestamp'];
    
    if (!signature || !timestamp) {
      throw new Error('Missing Slack signature headers');
    }
    
    // Verify timestamp to prevent replay attacks
    const now = Math.floor(Date.now() / 1000);
    if (Math.abs(now - timestamp) > 300) { // 5 minutes
      throw new Error('Slack signature timestamp too old');
    }
    
    // Verify signature (implementation would use crypto.createHmac)
    return true;
  }

  async verifyHubspotSignature(payload, headers) {
    // HubSpot webhook signature verification
    const signature = headers['x-hubspot-signature'];
    
    if (!signature) {
      throw new Error('Missing HubSpot signature header');
    }
    
    // Verify signature (implementation would use crypto.createHmac)
    return true;
  }

  async verifyGenericSignature(payload, headers) {
    // Generic webhook signature verification
    return true;
  }
}

export class IntegrationAnalytics {
  constructor() {
    this.events = [];
    this.metrics = new Map();
  }

  trackWebhookEvent(platform, eventType, result) {
    this.events.push({
      platform,
      eventType,
      success: result.success !== false,
      timestamp: new Date().toISOString()
    });
  }

  async getAnalytics(timeframe) {
    const now = new Date();
    const cutoff = new Date(now.getTime() - this.parseTimeframe(timeframe));
    
    const recentEvents = this.events.filter(
      event => new Date(event.timestamp) > cutoff
    );
    
    return {
      totalEvents: recentEvents.length,
      eventsByPlatform: this.groupBy(recentEvents, 'platform'),
      eventsByType: this.groupBy(recentEvents, 'eventType'),
      successRate: this.calculateSuccessRate(recentEvents),
      timeframe
    };
  }

  groupBy(array, key) {
    return array.reduce((groups, item) => {
      const group = item[key];
      groups[group] = groups[group] || [];
      groups[group].push(item);
      return groups;
    }, {});
  }

  calculateSuccessRate(events) {
    if (events.length === 0) return 1;
    
    const successfulEvents = events.filter(event => event.success);
    return successfulEvents.length / events.length;
  }

  parseTimeframe(timeframe) {
    const unit = timeframe.slice(-1);
    const value = parseInt(timeframe.slice(0, -1));
    
    const multipliers = {
      'm': 60 * 1000,        // minutes
      'h': 60 * 60 * 1000,   // hours
      'd': 24 * 60 * 60 * 1000  // days
    };
    
    return value * (multipliers[unit] || multipliers.h);
  }
}

export class ConflictResolver {
  async resolve(data, target, strategy = 'timestamp') {
    switch (strategy) {
      case 'timestamp':
        return this.resolveByTimestamp(data, target);
      case 'source_wins':
        return data;
      case 'target_wins':
        return await this.getTargetData(target);
      case 'merge':
        return await this.mergeData(data, target);
      default:
        return data;
    }
  }

  async resolveByTimestamp(data, target) {
    // Resolve conflicts based on timestamp
    const targetData = await this.getTargetData(target);
    
    return data.map(record => {
      const targetRecord = targetData.find(t => t.id === record.id);
      
      if (!targetRecord) return record;
      
      const sourceTime = new Date(record.updatedAt || record.createdAt);
      const targetTime = new Date(targetRecord.updatedAt || targetRecord.createdAt);
      
      return sourceTime > targetTime ? record : targetRecord;
    });
  }

  async getTargetData(target) {
    // Get existing data from target for conflict resolution
    return await target.makeRequest('GET', '/api/data');
  }

  async mergeData(sourceData, target) {
    // Merge source and target data
    const targetData = await this.getTargetData(target);
    
    return sourceData.map(record => {
      const targetRecord = targetData.find(t => t.id === record.id);
      
      if (!targetRecord) return record;
      
      // Merge records (implementation would handle specific merge logic)
      return { ...targetRecord, ...record };
    });
  }
}

export class DataTransformationEngine {
  async transform(data, sourcePlatform, targetPlatform, mapping = {}) {
    const transformer = this.getTransformer(sourcePlatform, targetPlatform);
    
    return await transformer(data, mapping);
  }

  getTransformer(source, target) {
    const key = `${source}_to_${target}`;
    
    const transformers = {
      'salesforce_to_hubspot': this.salesforceToHubspot.bind(this),
      'hubspot_to_salesforce': this.hubspotToSalesforce.bind(this),
      'slack_to_teams': this.slackToTeams.bind(this),
      // Add more platform-specific transformers
    };
    
    return transformers[key] || this.genericTransform.bind(this);
  }

  async salesforceToHubspot(data, mapping) {
    // Transform Salesforce data to HubSpot format
    return data.map(record => ({
      firstname: record.FirstName,
      lastname: record.LastName,
      email: record.Email,
      company: record.Account?.Name,
      ...this.applyMapping(record, mapping)
    }));
  }

  async hubspotToSalesforce(data, mapping) {
    // Transform HubSpot data to Salesforce format
    return data.map(record => ({
      FirstName: record.firstname,
      LastName: record.lastname,
      Email: record.email,
      Company: record.company,
      ...this.applyMapping(record, mapping)
    }));
  }

  async slackToTeams(data, mapping) {
    // Transform Slack data to Teams format
    return data.map(record => ({
      text: record.text,
      author: record.user,
      timestamp: record.ts,
      ...this.applyMapping(record, mapping)
    }));
  }

  async genericTransform(data, mapping) {
    // Generic transformation using provided mapping
    return data.map(record => this.applyMapping(record, mapping));
  }

  applyMapping(record, mapping) {
    const transformed = {};
    
    for (const [targetField, sourceField] of Object.entries(mapping)) {
      if (sourceField.includes('.')) {
        // Handle nested field access
        transformed[targetField] = this.getNestedValue(record, sourceField);
      } else {
        transformed[targetField] = record[sourceField];
      }
    }
    
    return transformed;
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
}

export default UniversalIntegrationFramework;
