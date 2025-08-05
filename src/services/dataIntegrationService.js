/**
 * Advanced Data Integration Service
 * Provides comprehensive integration with CRM systems, market data providers, and external APIs
 */

class DataIntegrationService {
  constructor() {
    this.integrations = new Map();
    this.cache = new Map();
    this.syncQueue = [];
    this.isProcessing = false;
    this.webhookEndpoints = new Map();
    this.realTimeConnections = new Map();
    
    // Initialize supported integrations
    this.initializeSupportedIntegrations();
  }

  /**
   * Initialize supported integration configurations
   */
  initializeSupportedIntegrations() {
    this.supportedIntegrations = {
      // CRM Systems
      salesforce: {
        name: 'Salesforce',
        type: 'crm',
        apiVersion: 'v58.0',
        endpoints: {
          accounts: '/services/data/v58.0/sobjects/Account',
          contacts: '/services/data/v58.0/sobjects/Contact',
          opportunities: '/services/data/v58.0/sobjects/Opportunity',
          leads: '/services/data/v58.0/sobjects/Lead'
        },
        authType: 'oauth2',
        rateLimits: { requests: 100000, per: 'day' },
        realTimeSupport: true
      },
      hubspot: {
        name: 'HubSpot',
        type: 'crm',
        apiVersion: 'v3',
        endpoints: {
          companies: '/crm/v3/objects/companies',
          contacts: '/crm/v3/objects/contacts',
          deals: '/crm/v3/objects/deals',
          engagements: '/crm/v3/objects/engagements'
        },
        authType: 'api_key',
        rateLimits: { requests: 100, per: 'second' },
        realTimeSupport: true
      },
      pipedrive: {
        name: 'Pipedrive',
        type: 'crm',
        apiVersion: 'v1',
        endpoints: {
          deals: '/v1/deals',
          persons: '/v1/persons',
          organizations: '/v1/organizations',
          activities: '/v1/activities'
        },
        authType: 'api_key',
        rateLimits: { requests: 100, per: 'minute' },
        realTimeSupport: false
      },

      // Market Data Providers
      bloomberg: {
        name: 'Bloomberg Terminal',
        type: 'market_data',
        apiVersion: 'v3',
        endpoints: {
          securities: '/eap/catalogs/bbg/securities',
          pricing: '/eap/catalogs/bbg/pricing',
          fundamentals: '/eap/catalogs/bbg/fundamentals',
          estimates: '/eap/catalogs/bbg/estimates'
        },
        authType: 'certificate',
        rateLimits: { requests: 1000, per: 'minute' },
        realTimeSupport: true
      },
      refinitiv: {
        name: 'Refinitiv Eikon',
        type: 'market_data',
        apiVersion: 'v1',
        endpoints: {
          timeseries: '/data/historical-pricing/v1/views/summaries',
          fundamentals: '/data/fundamentals/v1/views/estimates',
          news: '/data/news/v1/headlines',
          analytics: '/data/quantitative-analytics/v1/calculations'
        },
        authType: 'oauth2',
        rateLimits: { requests: 500, per: 'minute' },
        realTimeSupport: true
      },
      factset: {
        name: 'FactSet',
        type: 'market_data',
        apiVersion: 'v2',
        endpoints: {
          companies: '/factset-entity/v1/entity-structures',
          estimates: '/factset-estimates/v2/consensus',
          prices: '/factset-prices/v1/prices',
          ownership: '/factset-ownership/v1/holdings'
        },
        authType: 'basic',
        rateLimits: { requests: 200, per: 'minute' },
        realTimeSupport: false
      },

      // Financial Data APIs
      alpha_vantage: {
        name: 'Alpha Vantage',
        type: 'financial_data',
        apiVersion: 'v1',
        endpoints: {
          time_series: '/query?function=TIME_SERIES_DAILY',
          fundamentals: '/query?function=OVERVIEW',
          earnings: '/query?function=EARNINGS',
          income_statement: '/query?function=INCOME_STATEMENT'
        },
        authType: 'api_key',
        rateLimits: { requests: 5, per: 'minute' },
        realTimeSupport: false
      },
      financial_modeling_prep: {
        name: 'Financial Modeling Prep',
        type: 'financial_data',
        apiVersion: 'v3',
        endpoints: {
          company_profile: '/v3/profile',
          financial_statements: '/v3/income-statement',
          ratios: '/v3/ratios',
          dcf: '/v3/discounted-cash-flow'
        },
        authType: 'api_key',
        rateLimits: { requests: 300, per: 'minute' },
        realTimeSupport: false
      },

      // Legal & Regulatory Data
      sec_edgar: {
        name: 'SEC EDGAR',
        type: 'regulatory',
        apiVersion: 'v1',
        endpoints: {
          filings: '/Archives/edgar/data',
          companies: '/files/company_tickers.json',
          facts: '/api/xbrl/companyfacts'
        },
        authType: 'none',
        rateLimits: { requests: 10, per: 'second' },
        realTimeSupport: false
      }
    };
  }

  /**
   * Configure integration with external system
   */
  async configureIntegration(systemId, config) {
    try {
      const integration = this.supportedIntegrations[systemId];
      if (!integration) {
        throw new Error(`Unsupported integration: ${systemId}`);
      }

      // Validate configuration
      await this.validateIntegrationConfig(systemId, config);

      // Test connection
      const connectionTest = await this.testConnection(systemId, config);
      if (!connectionTest.success) {
        throw new Error(`Connection test failed: ${connectionTest.error}`);
      }

      // Store configuration
      this.integrations.set(systemId, {
        ...integration,
        config,
        status: 'active',
        lastSync: null,
        metrics: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          averageResponseTime: 0
        }
      });

      // Set up real-time connection if supported
      if (integration.realTimeSupport) {
        await this.setupRealTimeConnection(systemId, config);
      }

      // Set up webhook if needed
      if (config.webhookUrl) {
        await this.setupWebhook(systemId, config.webhookUrl);
      }

      console.log(`Successfully configured integration: ${integration.name}`);
      return { success: true, systemId, name: integration.name };

    } catch (error) {
      console.error(`Failed to configure integration ${systemId}:`, error);
      throw error;
    }
  }

  /**
   * Validate integration configuration
   */
  async validateIntegrationConfig(systemId, config) {
    const integration = this.supportedIntegrations[systemId];
    
    // Check required fields based on auth type
    switch (integration.authType) {
      case 'oauth2':
        if (!config.clientId || !config.clientSecret) {
          throw new Error('OAuth2 requires clientId and clientSecret');
        }
        break;
      case 'api_key':
        if (!config.apiKey) {
          throw new Error('API key is required');
        }
        break;
      case 'basic':
        if (!config.username || !config.password) {
          throw new Error('Basic auth requires username and password');
        }
        break;
      case 'certificate':
        if (!config.certificatePath || !config.privateKeyPath) {
          throw new Error('Certificate auth requires certificate and private key paths');
        }
        break;
    }

    // Validate endpoints if provided
    if (config.customEndpoints) {
      for (const [key, endpoint] of Object.entries(config.customEndpoints)) {
        if (!endpoint.startsWith('http')) {
          throw new Error(`Invalid endpoint for ${key}: ${endpoint}`);
        }
      }
    }

    return true;
  }

  /**
   * Test connection to external system
   */
  async testConnection(systemId, config) {
    try {
      const integration = this.supportedIntegrations[systemId];
      const headers = await this.buildAuthHeaders(systemId, config);
      
      // Use a simple endpoint for testing
      const testEndpoint = config.baseUrl || this.getDefaultBaseUrl(systemId);
      
      const response = await fetch(testEndpoint, {
        method: 'GET',
        headers: {
          ...headers,
          'User-Agent': 'CPP-DealLab/1.0'
        },
        timeout: 10000
      });

      return {
        success: response.ok,
        status: response.status,
        responseTime: response.headers.get('X-Response-Time') || 'N/A'
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Sync data from external system
   */
  async syncData(systemId, dataType, options = {}) {
    const integration = this.integrations.get(systemId);
    if (!integration) {
      throw new Error(`Integration not configured: ${systemId}`);
    }

    try {
      // Check rate limits
      await this.checkRateLimit(systemId);

      // Build request
      const endpoint = this.getEndpoint(systemId, dataType, options);
      const headers = await this.buildAuthHeaders(systemId, integration.config);
      
      const startTime = Date.now();
      
      // Make request
      const response = await fetch(endpoint, {
        method: options.method || 'GET',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
          'User-Agent': 'CPP-DealLab/1.0'
        },
        body: options.data ? JSON.stringify(options.data) : undefined
      });

      const responseTime = Date.now() - startTime;

      // Update metrics
      this.updateMetrics(systemId, response.ok, responseTime);

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform data to standardized format
      const transformedData = await this.transformData(systemId, dataType, data);

      // Cache the result
      const cacheKey = `${systemId}:${dataType}:${JSON.stringify(options)}`;
      this.cache.set(cacheKey, {
        data: transformedData,
        timestamp: new Date(),
        ttl: options.cacheTTL || 300000 // 5 minutes default
      });

      // Update last sync time
      integration.lastSync = new Date();

      return {
        success: true,
        data: transformedData,
        metadata: {
          source: integration.name,
          timestamp: new Date(),
          recordCount: Array.isArray(transformedData) ? transformedData.length : 1,
          responseTime
        }
      };

    } catch (error) {
      this.updateMetrics(systemId, false, 0);
      console.error(`Data sync failed for ${systemId}:`, error);
      throw error;
    }
  }

  /**
   * Get cached data if available and not expired
   */
  getCachedData(systemId, dataType, options = {}) {
    const cacheKey = `${systemId}:${dataType}:${JSON.stringify(options)}`;
    const cached = this.cache.get(cacheKey);
    
    if (!cached) return null;
    
    const now = Date.now();
    const age = now - cached.timestamp.getTime();
    
    if (age > cached.ttl) {
      this.cache.delete(cacheKey);
      return null;
    }
    
    return cached.data;
  }

  /**
   * Real-time data streaming
   */
  async setupRealTimeConnection(systemId, config) {
    const integration = this.supportedIntegrations[systemId];
    
    if (!integration.realTimeSupport) {
      console.log(`Real-time not supported for ${systemId}`);
      return;
    }

    try {
      let connection;
      
      switch (systemId) {
        case 'salesforce':
          connection = await this.setupSalesforceStreaming(config);
          break;
        case 'hubspot':
          connection = await this.setupHubSpotWebhooks(config);
          break;
        case 'bloomberg':
          connection = await this.setupBloombergSocket(config);
          break;
        case 'refinitiv':
          connection = await this.setupRefinitivStreaming(config);
          break;
        default:
          console.log(`Real-time setup not implemented for ${systemId}`);
          return;
      }

      this.realTimeConnections.set(systemId, connection);
      console.log(`Real-time connection established for ${integration.name}`);

    } catch (error) {
      console.error(`Failed to setup real-time connection for ${systemId}:`, error);
    }
  }

  /**
   * Batch sync multiple data types
   */
  async batchSync(systemId, requests) {
    const results = [];
    
    for (const request of requests) {
      try {
        const result = await this.syncData(systemId, request.dataType, request.options);
        results.push({
          ...request,
          success: true,
          data: result.data,
          metadata: result.metadata
        });
      } catch (error) {
        results.push({
          ...request,
          success: false,
          error: error.message
        });
      }
    }
    
    return results;
  }

  /**
   * Intelligent data mapping and transformation
   */
  async transformData(systemId, dataType, rawData) {
    const transformer = this.getDataTransformer(systemId, dataType);
    
    if (!transformer) {
      return rawData; // Return as-is if no transformer
    }
    
    try {
      return await transformer(rawData);
    } catch (error) {
      console.error(`Data transformation failed for ${systemId}:${dataType}:`, error);
      return rawData;
    }
  }

  /**
   * Get data transformer function
   */
  getDataTransformer(systemId, dataType) {
    const transformers = {
      // Salesforce transformers
      'salesforce:accounts': (data) => ({
        companies: data.records?.map(record => ({
          id: record.Id,
          name: record.Name,
          industry: record.Industry,
          revenue: record.AnnualRevenue,
          employees: record.NumberOfEmployees,
          website: record.Website,
          phone: record.Phone,
          address: {
            street: record.BillingStreet,
            city: record.BillingCity,
            state: record.BillingState,
            country: record.BillingCountry,
            postalCode: record.BillingPostalCode
          },
          lastModified: record.LastModifiedDate
        })) || []
      }),

      // HubSpot transformers
      'hubspot:companies': (data) => ({
        companies: data.results?.map(company => ({
          id: company.id,
          name: company.properties.name,
          domain: company.properties.domain,
          industry: company.properties.industry,
          revenue: company.properties.annualrevenue,
          employees: company.properties.numberofemployees,
          city: company.properties.city,
          state: company.properties.state,
          country: company.properties.country,
          lastModified: company.updatedAt
        })) || []
      }),

      // Bloomberg transformers
      'bloomberg:securities': (data) => ({
        securities: data.data?.map(security => ({
          id: security.id,
          ticker: security.idBbGlobal,
          name: security.name,
          marketCap: security.marketCap,
          sector: security.gicsSector,
          industry: security.gicsIndustry,
          country: security.countryIso,
          currency: security.currency,
          lastPrice: security.lastPrice,
          lastUpdated: security.lastUpdated
        })) || []
      }),

      // Financial Modeling Prep transformers
      'financial_modeling_prep:company_profile': (data) => ({
        profile: data.map ? data.map(company => ({
          symbol: company.symbol,
          companyName: company.companyName,
          marketCap: company.mktCap,
          sector: company.sector,
          industry: company.industry,
          website: company.website,
          description: company.description,
          ceo: company.ceo,
          country: company.country,
          employees: company.fullTimeEmployees
        })) : []
      })
    };

    const key = `${systemId}:${dataType}`;
    return transformers[key];
  }

  /**
   * Build authentication headers
   */
  async buildAuthHeaders(systemId, config) {
    const integration = this.supportedIntegrations[systemId];
    const headers = {};

    switch (integration.authType) {
      case 'oauth2':
        // Handle OAuth2 token refresh if needed
        const token = await this.getOAuth2Token(systemId, config);
        headers['Authorization'] = `Bearer ${token}`;
        break;
        
      case 'api_key':
        if (systemId === 'hubspot') {
          headers['Authorization'] = `Bearer ${config.apiKey}`;
        } else if (systemId === 'alpha_vantage') {
          // Alpha Vantage uses query parameter, but we'll add as header for consistency
          headers['X-API-Key'] = config.apiKey;
        } else {
          headers['Authorization'] = `ApiKey ${config.apiKey}`;
        }
        break;
        
      case 'basic':
        const credentials = btoa(`${config.username}:${config.password}`);
        headers['Authorization'] = `Basic ${credentials}`;
        break;
        
      case 'certificate':
        // Certificate auth would be handled at the transport layer
        headers['X-Client-Certificate'] = 'present';
        break;
    }

    return headers;
  }

  /**
   * Check rate limits
   */
  async checkRateLimit(systemId) {
    const integration = this.integrations.get(systemId);
    const config = this.supportedIntegrations[systemId];
    
    if (!config.rateLimits) return;

    const metrics = integration.metrics;
    const now = Date.now();
    const timeWindow = this.getTimeWindowMs(config.rateLimits.per);
    
    // Simple rate limiting - in production would use more sophisticated algorithm
    if (metrics.requestsInWindow >= config.rateLimits.requests) {
      const waitTime = timeWindow - (now - metrics.windowStart);
      if (waitTime > 0) {
        throw new Error(`Rate limit exceeded. Wait ${Math.ceil(waitTime/1000)} seconds.`);
      }
      // Reset window
      metrics.requestsInWindow = 0;
      metrics.windowStart = now;
    }
    
    if (!metrics.windowStart) {
      metrics.windowStart = now;
      metrics.requestsInWindow = 0;
    }
    
    metrics.requestsInWindow++;
  }

  /**
   * Get time window in milliseconds
   */
  getTimeWindowMs(period) {
    switch (period) {
      case 'second': return 1000;
      case 'minute': return 60000;
      case 'hour': return 3600000;
      case 'day': return 86400000;
      default: return 60000;
    }
  }

  /**
   * Update integration metrics
   */
  updateMetrics(systemId, success, responseTime) {
    const integration = this.integrations.get(systemId);
    if (!integration) return;

    const metrics = integration.metrics;
    metrics.totalRequests++;
    
    if (success) {
      metrics.successfulRequests++;
      // Update running average response time
      const total = metrics.averageResponseTime * (metrics.successfulRequests - 1) + responseTime;
      metrics.averageResponseTime = total / metrics.successfulRequests;
    } else {
      metrics.failedRequests++;
    }
  }

  /**
   * Get endpoint URL for data type
   */
  getEndpoint(systemId, dataType, options) {
    const integration = this.supportedIntegrations[systemId];
    const config = this.integrations.get(systemId).config;
    
    const baseUrl = config.baseUrl || this.getDefaultBaseUrl(systemId);
    const endpoint = integration.endpoints[dataType];
    
    if (!endpoint) {
      throw new Error(`Unsupported data type: ${dataType} for ${systemId}`);
    }
    
    let url = baseUrl + endpoint;
    
    // Add query parameters
    if (options.params) {
      const params = new URLSearchParams(options.params);
      url += `?${params.toString()}`;
    }
    
    // Add API key to URL for services that require it
    if (integration.authType === 'api_key' && systemId === 'alpha_vantage') {
      const separator = url.includes('?') ? '&' : '?';
      url += `${separator}apikey=${config.apiKey}`;
    }
    
    return url;
  }

  /**
   * Get default base URL for integration
   */
  getDefaultBaseUrl(systemId) {
    const baseUrls = {
      salesforce: 'https://na1.salesforce.com',
      hubspot: 'https://api.hubapi.com',
      pipedrive: 'https://api.pipedrive.com',
      bloomberg: 'https://api.bloomberg.com',
      refinitiv: 'https://api.refinitiv.com',
      factset: 'https://api.factset.com',
      alpha_vantage: 'https://www.alphavantage.co',
      financial_modeling_prep: 'https://financialmodelingprep.com/api',
      sec_edgar: 'https://www.sec.gov'
    };
    
    return baseUrls[systemId];
  }

  /**
   * Get integration status and metrics
   */
  getIntegrationStatus(systemId) {
    const integration = this.integrations.get(systemId);
    if (!integration) {
      return { status: 'not_configured' };
    }

    return {
      status: integration.status,
      name: integration.name,
      type: integration.type,
      lastSync: integration.lastSync,
      metrics: integration.metrics,
      realTimeEnabled: this.realTimeConnections.has(systemId)
    };
  }

  /**
   * Get all configured integrations
   */
  getAllIntegrations() {
    const integrations = {};
    
    for (const [systemId, integration] of this.integrations.entries()) {
      integrations[systemId] = this.getIntegrationStatus(systemId);
    }
    
    return integrations;
  }

  /**
   * Remove integration configuration
   */
  async removeIntegration(systemId) {
    // Close real-time connection if exists
    const connection = this.realTimeConnections.get(systemId);
    if (connection) {
      await this.closeRealTimeConnection(systemId, connection);
      this.realTimeConnections.delete(systemId);
    }

    // Remove webhook if exists
    if (this.webhookEndpoints.has(systemId)) {
      await this.removeWebhook(systemId);
    }

    // Clear cache entries
    for (const [key] of this.cache.entries()) {
      if (key.startsWith(`${systemId}:`)) {
        this.cache.delete(key);
      }
    }

    // Remove integration
    this.integrations.delete(systemId);
    
    console.log(`Integration removed: ${systemId}`);
  }

  /**
   * Setup Salesforce streaming API
   */
  async setupSalesforceStreaming(config) {
    // Implementation would use Salesforce Streaming API
    console.log('Salesforce streaming setup (mock implementation)');
    return { type: 'salesforce_streaming', status: 'connected' };
  }

  /**
   * Setup HubSpot webhooks
   */
  async setupHubSpotWebhooks(config) {
    // Implementation would register webhook endpoints
    console.log('HubSpot webhooks setup (mock implementation)');
    return { type: 'hubspot_webhooks', status: 'registered' };
  }

  /**
   * Setup Bloomberg socket connection
   */
  async setupBloombergSocket(config) {
    // Implementation would use Bloomberg API socket
    console.log('Bloomberg socket setup (mock implementation)');
    return { type: 'bloomberg_socket', status: 'connected' };
  }

  /**
   * Setup Refinitiv streaming
   */
  async setupRefinitivStreaming(config) {
    // Implementation would use Refinitiv streaming API
    console.log('Refinitiv streaming setup (mock implementation)');
    return { type: 'refinitiv_streaming', status: 'connected' };
  }

  /**
   * OAuth2 token management
   */
  async getOAuth2Token(systemId, config) {
    // Simple mock implementation - in production would handle token refresh
    if (config.accessToken && this.isTokenValid(config.accessToken)) {
      return config.accessToken;
    }
    
    // Refresh token logic would go here
    return await this.refreshOAuth2Token(systemId, config);
  }

  /**
   * Check if OAuth2 token is valid
   */
  isTokenValid(token) {
    // Simple validation - in production would decode JWT and check expiry
    return token && token.length > 10;
  }

  /**
   * Refresh OAuth2 token
   */
  async refreshOAuth2Token(systemId, config) {
    // Mock implementation - would make actual OAuth2 refresh request
    console.log(`Refreshing OAuth2 token for ${systemId}`);
    return 'refreshed_access_token_' + Date.now();
  }

  /**
   * Setup webhook endpoint
   */
  async setupWebhook(systemId, webhookUrl) {
    this.webhookEndpoints.set(systemId, {
      url: webhookUrl,
      createdAt: new Date(),
      status: 'active'
    });
  }

  /**
   * Remove webhook endpoint
   */
  async removeWebhook(systemId) {
    this.webhookEndpoints.delete(systemId);
  }

  /**
   * Close real-time connection
   */
  async closeRealTimeConnection(systemId, connection) {
    // Implementation would properly close the connection
    console.log(`Closing real-time connection for ${systemId}`);
  }
}

// Create singleton instance
const dataIntegrationService = new DataIntegrationService();

export default dataIntegrationService;