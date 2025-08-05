/**
 * Enterprise Integration Hub
 * Manages all external integrations with institutional-grade reliability
 * Supports CRM, data providers, document management, and communication platforms
 */

import { v4 as uuidv4 } from 'uuid';
import { encryptionService } from '../security/encryptionService.js';
import { auditService } from '../auditService.js';

class IntegrationHub {
  constructor() {
    this.connectors = new Map();
    this.connectionPool = new Map();
    this.rateLimits = new Map();
    this.failoverStrategies = new Map();
    this.webhookEndpoints = new Map();
    
    this.initializeEnterpriseConnectors();
  }

  // Initialize enterprise-grade connectors
  initializeEnterpriseConnectors() {
    // CRM Integrations
    this.registerConnector({
      id: 'salesforce_enterprise',
      name: 'Salesforce Enterprise',
      type: 'crm',
      category: 'customer_relationship',
      endpoint: 'https://api.salesforce.com',
      authentication: {
        type: 'oauth2',
        scopes: ['full', 'api', 'custom_permissions'],
        refreshToken: true
      },
      capabilities: [
        'contact_sync',
        'deal_sync', 
        'activity_tracking',
        'custom_objects',
        'workflow_triggers'
      ],
      rateLimit: {
        requests: 100000,
        window: 'daily',
        burstLimit: 1000
      },
      sla: {
        availability: 99.9,
        responseTime: 200,
        throughput: 1000
      },
      compliance: ['SOC2', 'ISO27001', 'GDPR'],
      enterpriseFeatures: {
        fieldLevelSecurity: true,
        dataResidency: true,
        auditTrail: true,
        customReporting: true
      }
    });

    // Financial Data Providers
    this.registerConnector({
      id: 'pitchbook_enterprise',
      name: 'PitchBook Enterprise API',
      type: 'data_provider',
      category: 'financial_data',
      endpoint: 'https://api.pitchbook.com/v1',
      authentication: {
        type: 'api_key',
        keyLocation: 'header',
        keyName: 'X-PB-API-Key'
      },
      capabilities: [
        'company_data',
        'deal_data',
        'fund_data',
        'valuation_data',
        'comparable_analysis',
        'market_research'
      ],
      rateLimit: {
        requests: 50000,
        window: 'daily',
        burstLimit: 500
      },
      dataTypes: {
        companies: 'encrypted',
        deals: 'encrypted', 
        financials: 'highly_encrypted',
        valuations: 'highly_encrypted'
      }
    });

    this.registerConnector({
      id: 'capitaliq_enterprise',
      name: 'S&P Capital IQ Pro',
      type: 'data_provider',
      category: 'financial_data',
      endpoint: 'https://api.capitaliq.com/v2',
      authentication: {
        type: 'oauth2_client_credentials',
        tokenEndpoint: 'https://auth.capitaliq.com/oauth/token'
      },
      capabilities: [
        'financial_statements',
        'market_data',
        'screening',
        'comparable_companies',
        'industry_analysis',
        'credit_analysis'
      ]
    });

    // Document Management
    this.registerConnector({
      id: 'intralinks_datasite',
      name: 'Intralinks Datasite',
      type: 'document_management',
      category: 'data_room',
      endpoint: 'https://api.intralinks.com/v2',
      authentication: {
        type: 'oauth2',
        scopes: ['dataroom.admin', 'documents.read', 'documents.write']
      },
      capabilities: [
        'dataroom_creation',
        'document_upload',
        'access_control',
        'activity_tracking',
        'bulk_operations',
        'watermarking',
        'download_restrictions'
      ],
      enterpriseFeatures: {
        isoCompliance: true,
        dlp: true, // Data Loss Prevention
        forensicWatermarking: true,
        granularPermissions: true
      }
    });

    // Communication Platforms
    this.registerConnector({
      id: 'microsoft365_enterprise',
      name: 'Microsoft 365 Enterprise',
      type: 'communication',
      category: 'email_calendar',
      endpoint: 'https://graph.microsoft.com/v1.0',
      authentication: {
        type: 'oauth2',
        scopes: [
          'https://graph.microsoft.com/Mail.ReadWrite',
          'https://graph.microsoft.com/Calendars.ReadWrite',
          'https://graph.microsoft.com/Files.ReadWrite'
        ]
      },
      capabilities: [
        'email_tracking',
        'calendar_integration',
        'document_collaboration',
        'teams_integration',
        'sharepoint_sync'
      ]
    });

    // Alternative Data Sources
    this.registerConnector({
      id: 'preqin_enterprise',
      name: 'Preqin Enterprise',
      type: 'data_provider',
      category: 'alternative_data',
      endpoint: 'https://api.preqin.com/v1',
      capabilities: [
        'fund_performance',
        'deal_multiples',
        'market_trends',
        'fundraising_data',
        'investor_intelligence'
      ]
    });
  }

  // Register new connector
  registerConnector(config) {
    const connector = {
      ...config,
      id: config.id || uuidv4(),
      status: 'registered',
      registeredAt: new Date(),
      lastHealthCheck: null,
      totalRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      connectionPool: {
        active: 0,
        idle: 0,
        max: config.connectionPool?.max || 10
      }
    };

    this.connectors.set(connector.id, connector);
    this.initializeRateLimit(connector.id, config.rateLimit);
    
    console.log(`Registered connector: ${connector.name}`);
  }

  // Initialize rate limiting
  initializeRateLimit(connectorId, rateLimitConfig) {
    if (!rateLimitConfig) return;

    this.rateLimits.set(connectorId, {
      requests: 0,
      windowStart: Date.now(),
      limit: rateLimitConfig.requests,
      window: this.parseWindow(rateLimitConfig.window),
      burstLimit: rateLimitConfig.burstLimit || rateLimitConfig.requests,
      burstRequests: 0,
      burstWindowStart: Date.now()
    });
  }

  // Parse rate limit window
  parseWindow(window) {
    const windows = {
      'second': 1000,
      'minute': 60 * 1000,
      'hourly': 60 * 60 * 1000,
      'daily': 24 * 60 * 60 * 1000
    };
    return windows[window] || 60 * 60 * 1000; // Default to hourly
  }

  // Connect to external service
  async connect(connectorId, credentials, userId) {
    const connector = this.connectors.get(connectorId);
    if (!connector) {
      throw new Error(`Connector not found: ${connectorId}`);
    }

    try {
      // Encrypt and store credentials
      const encryptedCredentials = encryptionService.encryptData(
        credentials, 
        'integration_credentials', 
        userId
      );

      // Test connection
      const isHealthy = await this.performHealthCheck(connector, credentials);
      
      if (isHealthy) {
        connector.status = 'connected';
        connector.connectedAt = new Date();
        connector.credentials = encryptedCredentials;
        connector.connectedBy = userId;

        // Audit connection
        await auditService.logEvent('integration_connected', {
          action: 'connect',
          resource: 'integration_connector',
          resourceId: connectorId,
          details: {
            connectorName: connector.name,
            connectorType: connector.type
          },
          userId,
          component: 'integration_hub'
        });

        return { success: true, connector };
      } else {
        throw new Error('Connection health check failed');
      }
    } catch (error) {
      connector.status = 'failed';
      connector.lastError = error.message;
      connector.lastErrorAt = new Date();
      
      throw new Error(`Failed to connect to ${connector.name}: ${error.message}`);
    }
  }

  // Perform health check
  async performHealthCheck(connector, credentials) {
    // Simulate API health check
    const healthEndpoint = `${connector.endpoint}/health`;
    
    try {
      // Mock health check - in production would make actual API call
      const mockHealthy = Math.random() > 0.1; // 90% success rate
      
      connector.lastHealthCheck = new Date();
      
      if (mockHealthy) {
        connector.healthStatus = 'healthy';
        return true;
      } else {
        connector.healthStatus = 'unhealthy';
        return false;
      }
    } catch (error) {
      connector.healthStatus = 'error';
      connector.lastError = error.message;
      return false;
    }
  }

  // Make API request with enterprise features
  async makeRequest(connectorId, endpoint, options = {}, userId) {
    const connector = this.connectors.get(connectorId);
    if (!connector) {
      throw new Error(`Connector not found: ${connectorId}`);
    }

    if (connector.status !== 'connected') {
      throw new Error(`Connector not connected: ${connector.name}`);
    }

    // Check rate limits
    if (!this.checkRateLimit(connectorId)) {
      throw new Error('Rate limit exceeded');
    }

    const startTime = Date.now();
    
    try {
      // Decrypt credentials
      const credentials = encryptionService.decryptData(connector.credentials, userId);
      
      // Build request with authentication
      const request = this.buildAuthenticatedRequest(connector, endpoint, options, credentials);
      
      // Execute request with retry logic
      const response = await this.executeWithRetry(request, connector);
      
      // Update metrics
      this.updateMetrics(connector, startTime, true);
      
      // Audit request
      await this.auditRequest(connectorId, endpoint, options, userId, 'success');
      
      return response;
    } catch (error) {
      // Update metrics
      this.updateMetrics(connector, startTime, false);
      
      // Audit request
      await this.auditRequest(connectorId, endpoint, options, userId, 'failed', error);
      
      throw error;
    }
  }

  // Check rate limits
  checkRateLimit(connectorId) {
    const rateLimit = this.rateLimits.get(connectorId);
    if (!rateLimit) return true;

    const now = Date.now();
    
    // Reset window if expired
    if (now - rateLimit.windowStart >= rateLimit.window) {
      rateLimit.requests = 0;
      rateLimit.windowStart = now;
    }

    // Reset burst window if expired
    if (now - rateLimit.burstWindowStart >= 1000) { // 1 second burst window
      rateLimit.burstRequests = 0;
      rateLimit.burstWindowStart = now;
    }

    // Check limits
    if (rateLimit.requests >= rateLimit.limit) {
      return false;
    }

    if (rateLimit.burstRequests >= rateLimit.burstLimit) {
      return false;
    }

    // Increment counters
    rateLimit.requests++;
    rateLimit.burstRequests++;
    
    return true;
  }

  // Build authenticated request
  buildAuthenticatedRequest(connector, endpoint, options, credentials) {
    const url = `${connector.endpoint}${endpoint}`;
    const requestOptions = { ...options };

    // Add authentication based on type
    switch (connector.authentication.type) {
      case 'api_key':
        if (connector.authentication.keyLocation === 'header') {
          requestOptions.headers = {
            ...requestOptions.headers,
            [connector.authentication.keyName]: credentials.apiKey
          };
        } else if (connector.authentication.keyLocation === 'query') {
          requestOptions.params = {
            ...requestOptions.params,
            [connector.authentication.keyName]: credentials.apiKey
          };
        }
        break;
        
      case 'oauth2':
        requestOptions.headers = {
          ...requestOptions.headers,
          'Authorization': `Bearer ${credentials.accessToken}`
        };
        break;
        
      case 'oauth2_client_credentials':
        // Handle client credentials flow
        requestOptions.headers = {
          ...requestOptions.headers,
          'Authorization': `Bearer ${credentials.accessToken}`
        };
        break;
    }

    return { url, options: requestOptions };
  }

  // Execute request with retry logic
  async executeWithRetry(request, connector, maxRetries = 3) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // Mock API call - in production would use actual HTTP client
        const response = await this.mockApiCall(request, connector);
        return response;
      } catch (error) {
        lastError = error;
        
        // Check if error is retryable
        if (!this.isRetryableError(error) || attempt === maxRetries) {
          throw error;
        }
        
        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError;
  }

  // Mock API call for demonstration
  async mockApiCall(request, connector) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
    
    // Simulate occasional failures
    if (Math.random() < 0.05) { // 5% failure rate
      throw new Error('API request failed');
    }
    
    // Return mock data based on connector type
    return this.generateMockResponse(connector.type, request.url);
  }

  // Generate mock response
  generateMockResponse(connectorType, url) {
    const mockResponses = {
      'crm': {
        data: {
          contacts: [
            {
              id: 'sf_contact_1',
              name: 'John Smith',
              email: 'j.smith@example.com',
              company: 'TechCorp Inc.',
              lastModified: new Date().toISOString()
            }
          ]
        },
        metadata: {
          totalCount: 1,
          hasMore: false
        }
      },
      'data_provider': {
        data: {
          companies: [
            {
              id: 'pb_company_1',
              name: 'InnovateAI Systems',
              sector: 'Technology',
              revenue: 45000000,
              employees: 250,
              lastFundingRound: {
                type: 'Series B',
                amount: 25000000,
                date: '2024-01-15'
              }
            }
          ]
        }
      },
      'document_management': {
        data: {
          dataroom: {
            id: 'dr_123456',
            name: 'Project Alpha Data Room',
            url: 'https://dataroom.example.com/dr_123456',
            status: 'active',
            documentCount: 127
          }
        }
      }
    };

    return mockResponses[connectorType] || { data: {}, success: true };
  }

  // Check if error is retryable
  isRetryableError(error) {
    const retryableErrors = [
      'ECONNRESET',
      'ETIMEDOUT',
      'ENOTFOUND',
      'Rate limit exceeded',
      'Service temporarily unavailable'
    ];
    
    return retryableErrors.some(retryableError => 
      error.message.includes(retryableError)
    );
  }

  // Update connector metrics
  updateMetrics(connector, startTime, success) {
    const responseTime = Date.now() - startTime;
    
    connector.totalRequests++;
    if (!success) {
      connector.failedRequests++;
    }
    
    // Update average response time
    connector.averageResponseTime = 
      (connector.averageResponseTime * (connector.totalRequests - 1) + responseTime) / 
      connector.totalRequests;
    
    connector.lastRequestAt = new Date();
  }

  // Audit API request
  async auditRequest(connectorId, endpoint, options, userId, status, error = null) {
    await auditService.logEvent('integration_request', {
      action: 'api_request',
      resource: 'integration_request',
      resourceId: `${connectorId}_${Date.now()}`,
      details: {
        connectorId,
        endpoint,
        method: options.method || 'GET',
        status,
        error: error?.message
      },
      userId,
      component: 'integration_hub'
    });
  }

  // Sync data from external source
  async syncData(connectorId, syncConfig, userId) {
    const connector = this.connectors.get(connectorId);
    if (!connector) {
      throw new Error(`Connector not found: ${connectorId}`);
    }

    const syncId = uuidv4();
    const sync = {
      id: syncId,
      connectorId,
      config: syncConfig,
      status: 'running',
      startedAt: new Date(),
      startedBy: userId,
      progress: 0,
      recordsProcessed: 0,
      recordsSuccess: 0,
      recordsError: 0,
      errors: []
    };

    try {
      // Execute sync based on connector capabilities
      if (connector.capabilities.includes('contact_sync')) {
        await this.syncContacts(connector, syncConfig, sync, userId);
      }
      
      if (connector.capabilities.includes('deal_sync')) {
        await this.syncDeals(connector, syncConfig, sync, userId);
      }
      
      if (connector.capabilities.includes('company_data')) {
        await this.syncCompanies(connector, syncConfig, sync, userId);
      }

      sync.status = 'completed';
      sync.completedAt = new Date();
      
      return sync;
    } catch (error) {
      sync.status = 'failed';
      sync.error = error.message;
      sync.completedAt = new Date();
      
      throw error;
    }
  }

  // Sync contacts from CRM
  async syncContacts(connector, config, sync, userId) {
    const batchSize = config.batchSize || 100;
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      try {
        const response = await this.makeRequest(
          connector.id,
          `/contacts?limit=${batchSize}&offset=${offset}`,
          { method: 'GET' },
          userId
        );

        const contacts = response.data.contacts || [];
        
        for (const contact of contacts) {
          // Process and store contact
          await this.processContact(contact, connector.id, userId);
          sync.recordsProcessed++;
          sync.recordsSuccess++;
        }

        hasMore = response.metadata?.hasMore || false;
        offset += batchSize;
        sync.progress = Math.min(100, (sync.recordsProcessed / (config.estimatedTotal || 1000)) * 100);
        
      } catch (error) {
        sync.recordsError++;
        sync.errors.push({
          batch: Math.floor(offset / batchSize),
          error: error.message,
          timestamp: new Date()
        });
        
        // Continue with next batch on error
        offset += batchSize;
      }
    }
  }

  // Process individual contact
  async processContact(contactData, connectorId, userId) {
    // Transform and validate contact data
    const contact = {
      id: uuidv4(),
      externalId: contactData.id,
      connectorId,
      name: contactData.name,
      email: contactData.email,
      company: contactData.company,
      phone: contactData.phone,
      title: contactData.title,
      lastModified: contactData.lastModified,
      syncedAt: new Date(),
      syncedBy: userId
    };

    // Store in local database (would integrate with actual database)
    console.log(`Processed contact: ${contact.name} from ${connectorId}`);
    
    return contact;
  }

  // Get connector status
  getConnectorStatus(connectorId) {
    const connector = this.connectors.get(connectorId);
    if (!connector) {
      return null;
    }

    const rateLimit = this.rateLimits.get(connectorId);
    
    return {
      id: connector.id,
      name: connector.name,
      type: connector.type,
      status: connector.status,
      healthStatus: connector.healthStatus,
      lastHealthCheck: connector.lastHealthCheck,
      metrics: {
        totalRequests: connector.totalRequests,
        failedRequests: connector.failedRequests,
        successRate: connector.totalRequests > 0 ? 
          ((connector.totalRequests - connector.failedRequests) / connector.totalRequests * 100).toFixed(2) : 0,
        averageResponseTime: Math.round(connector.averageResponseTime)
      },
      rateLimit: rateLimit ? {
        used: rateLimit.requests,
        limit: rateLimit.limit,
        resetTime: new Date(rateLimit.windowStart + rateLimit.window),
        burstUsed: rateLimit.burstRequests,
        burstLimit: rateLimit.burstLimit
      } : null,
      lastRequestAt: connector.lastRequestAt,
      connectedAt: connector.connectedAt
    };
  }

  // Get all connector statuses
  getAllConnectorStatuses() {
    const statuses = [];
    
    for (const [connectorId, connector] of this.connectors.entries()) {
      statuses.push(this.getConnectorStatus(connectorId));
    }
    
    return statuses.sort((a, b) => a.name.localeCompare(b.name));
  }

  // Setup webhook endpoint
  setupWebhook(connectorId, events, callbackUrl, userId) {
    const webhookId = uuidv4();
    const webhook = {
      id: webhookId,
      connectorId,
      events,
      callbackUrl,
      secret: this.generateWebhookSecret(),
      active: true,
      createdBy: userId,
      createdAt: new Date(),
      lastTriggered: null,
      totalEvents: 0
    };

    this.webhookEndpoints.set(webhookId, webhook);
    
    console.log(`Setup webhook for ${connectorId}: ${events.join(', ')}`);
    
    return webhook;
  }

  // Generate webhook secret
  generateWebhookSecret() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // Process incoming webhook
  async processWebhook(webhookId, payload, signature, userId) {
    const webhook = this.webhookEndpoints.get(webhookId);
    if (!webhook) {
      throw new Error('Webhook not found');
    }

    // Verify signature
    if (!this.verifyWebhookSignature(payload, signature, webhook.secret)) {
      throw new Error('Invalid webhook signature');
    }

    webhook.lastTriggered = new Date();
    webhook.totalEvents++;

    // Process webhook payload
    await this.handleWebhookEvent(webhook, payload, userId);
    
    return { success: true };
  }

  // Verify webhook signature
  verifyWebhookSignature(payload, signature, secret) {
    // Implementation would depend on the specific webhook signature scheme
    // This is a simplified example
    return signature === `sha256=${secret}`;
  }

  // Handle webhook event
  async handleWebhookEvent(webhook, payload, userId) {
    const connector = this.connectors.get(webhook.connectorId);
    
    // Route to appropriate handler based on event type
    switch (payload.event) {
      case 'contact.updated':
        await this.handleContactUpdate(payload.data, connector.id, userId);
        break;
      case 'deal.created':
        await this.handleDealCreated(payload.data, connector.id, userId);
        break;
      default:
        console.log(`Unhandled webhook event: ${payload.event}`);
    }
  }

  // Handle contact update webhook
  async handleContactUpdate(contactData, connectorId, userId) {
    await this.processContact(contactData, connectorId, userId);
    console.log(`Contact updated via webhook: ${contactData.id}`);
  }

  // Handle deal created webhook
  async handleDealCreated(dealData, connectorId, userId) {
    console.log(`New deal created via webhook: ${dealData.id}`);
  }
}

// Create singleton instance
export const integrationHub = new IntegrationHub();
export default integrationHub;