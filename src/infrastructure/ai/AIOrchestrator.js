import { EventEmitter } from 'events';
import crypto from 'crypto';
import { aiResponseCache } from '../cache/CacheManager.js';
import { connectionManager } from '../database/ConnectionManager.js';

class AIOrchestrator extends EventEmitter {
  constructor() {
    super();
    
    this.providers = new Map();
    this.fallbackChain = [];
    this.circuitBreakers = new Map();
    this.requestQueue = [];
    this.activeRequests = new Map();
    this.rateLimits = new Map();
    
    this.metrics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      providerFailures: new Map(),
      cacheHits: 0,
      cacheMisses: 0
    };

    this.setupProviders();
    this.startMetricsCollection();
  }

  setupProviders() {
    // Cerebras AI Provider
    this.registerProvider('cerebras', {
      endpoint: 'https://api.cerebras.ai/v1/chat/completions',
      apiKey: process.env.CEREBRAS_API_KEY,
      model: 'llama3.1-70b',
      maxTokens: 4000,
      rateLimit: { requests: 100, window: 60000 }, // 100 requests per minute
      timeout: 30000,
      retries: 2,
      priority: 1
    });

    // OpenAI Provider (fallback)
    this.registerProvider('openai', {
      endpoint: 'https://api.openai.com/v1/chat/completions',
      apiKey: process.env.OPENAI_API_KEY,
      model: 'gpt-4-turbo-preview',
      maxTokens: 4000,
      rateLimit: { requests: 50, window: 60000 }, // 50 requests per minute
      timeout: 45000,
      retries: 3,
      priority: 2
    });

    // Anthropic Provider (fallback)
    this.registerProvider('anthropic', {
      endpoint: 'https://api.anthropic.com/v1/messages',
      apiKey: process.env.ANTHROPIC_API_KEY,
      model: 'claude-3-sonnet-20240229',
      maxTokens: 4000,
      rateLimit: { requests: 30, window: 60000 }, // 30 requests per minute
      timeout: 60000,
      retries: 2,
      priority: 3
    });

    // Azure OpenAI Provider (enterprise fallback)
    this.registerProvider('azure-openai', {
      endpoint: process.env.AZURE_OPENAI_ENDPOINT,
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      model: 'gpt-4',
      maxTokens: 4000,
      rateLimit: { requests: 200, window: 60000 },
      timeout: 30000,
      retries: 2,
      priority: 4
    });

    // Set fallback chain based on priority
    this.fallbackChain = Array.from(this.providers.entries())
      .sort(([,a], [,b]) => a.priority - b.priority)
      .map(([name]) => name);

    console.log(`🤖 AI Orchestrator initialized with providers: ${this.fallbackChain.join(', ')}`);
  }

  registerProvider(name, config) {
    this.providers.set(name, {
      ...config,
      isHealthy: true,
      lastHealthCheck: Date.now(),
      consecutiveFailures: 0,
      maxConsecutiveFailures: 3
    });

    // Initialize circuit breaker
    this.circuitBreakers.set(name, {
      state: 'closed', // closed, open, half-open
      failures: 0,
      lastFailure: null,
      threshold: 5,
      timeout: 60000 // 1 minute
    });

    // Initialize rate limiting
    this.rateLimits.set(name, {
      requests: [],
      limit: config.rateLimit.requests,
      window: config.rateLimit.window
    });

    this.metrics.providerFailures.set(name, 0);
  }

  async processRequest(request, context = {}) {
    const requestId = crypto.randomUUID();
    const startTime = Date.now();

    try {
      this.metrics.totalRequests++;
      
      // Check cache first
      const cacheKey = this.generateCacheKey(request, context);
      const cached = await aiResponseCache.getCachedResponse(
        context.tenantId,
        request,
        context
      );

      if (cached) {
        this.metrics.cacheHits++;
        this.emit('requestCompleted', {
          requestId,
          fromCache: true,
          duration: Date.now() - startTime
        });
        
        return {
          success: true,
          data: cached,
          provider: 'cache',
          requestId,
          fromCache: true
        };
      }

      this.metrics.cacheMisses++;

      // Add to active requests
      this.activeRequests.set(requestId, {
        request,
        context,
        startTime,
        attempts: []
      });

      // Process through provider chain
      const result = await this.executeWithFallback(request, context, requestId);
      
      // Cache successful results
      if (result.success) {
        await aiResponseCache.setCachedResponse(
          context.tenantId,
          request,
          context,
          result.data
        );
        
        this.metrics.successfulRequests++;
      } else {
        this.metrics.failedRequests++;
      }

      // Update metrics
      const duration = Date.now() - startTime;
      this.updateAverageResponseTime(duration);

      this.emit('requestCompleted', {
        requestId,
        success: result.success,
        provider: result.provider,
        duration,
        fromCache: false
      });

      return result;

    } catch (error) {
      this.metrics.failedRequests++;
      
      this.emit('requestFailed', {
        requestId,
        error: error.message,
        duration: Date.now() - startTime
      });

      throw error;
    } finally {
      this.activeRequests.delete(requestId);
    }
  }

  async executeWithFallback(request, context, requestId) {
    let lastError;
    const attempts = [];

    for (const providerName of this.fallbackChain) {
      const provider = this.providers.get(providerName);
      
      if (!provider || !this.isProviderAvailable(providerName)) {
        continue;
      }

      try {
        const attemptStart = Date.now();
        console.log(`🤖 Attempting request ${requestId} with provider: ${providerName}`);

        const result = await this.executeProviderRequest(providerName, request, context);
        
        const attemptDuration = Date.now() - attemptStart;
        attempts.push({
          provider: providerName,
          success: true,
          duration: attemptDuration
        });

        // Reset circuit breaker on success
        this.resetCircuitBreaker(providerName);

        return {
          success: true,
          data: result,
          provider: providerName,
          requestId,
          attempts
        };

      } catch (error) {
        const attemptDuration = Date.now() - attemptStart;
        attempts.push({
          provider: providerName,
          success: false,
          error: error.message,
          duration: attemptDuration
        });

        console.warn(`Provider ${providerName} failed for request ${requestId}:`, error.message);
        
        // Update circuit breaker
        this.recordProviderFailure(providerName);
        
        lastError = error;
        continue;
      }
    }

    // All providers failed
    return {
      success: false,
      error: lastError?.message || 'All AI providers unavailable',
      requestId,
      attempts
    };
  }

  async executeProviderRequest(providerName, request, context) {
    const provider = this.providers.get(providerName);
    
    // Check rate limiting
    if (!this.checkRateLimit(providerName)) {
      throw new Error(`Rate limit exceeded for provider ${providerName}`);
    }

    // Record rate limit usage
    this.recordRateLimitUsage(providerName);

    // Execute request based on provider type
    switch (providerName) {
      case 'cerebras':
        return this.executeCerebrasRequest(provider, request, context);
      case 'openai':
        return this.executeOpenAIRequest(provider, request, context);
      case 'anthropic':
        return this.executeAnthropicRequest(provider, request, context);
      case 'azure-openai':
        return this.executeAzureOpenAIRequest(provider, request, context);
      default:
        throw new Error(`Unknown provider: ${providerName}`);
    }
  }

  async executeCerebrasRequest(provider, request, context) {
    const payload = {
      model: provider.model,
      messages: this.formatMessages(request.messages),
      max_tokens: Math.min(request.maxTokens || provider.maxTokens, provider.maxTokens),
      temperature: request.temperature || 0.7,
      stream: false
    };

    const response = await this.makeHTTPRequest(provider.endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      timeout: provider.timeout
    });

    if (!response.choices || response.choices.length === 0) {
      throw new Error('No response choices returned from Cerebras');
    }

    return {
      content: response.choices[0].message.content,
      model: response.model,
      usage: response.usage,
      finishReason: response.choices[0].finish_reason
    };
  }

  async executeOpenAIRequest(provider, request, context) {
    const payload = {
      model: provider.model,
      messages: this.formatMessages(request.messages),
      max_tokens: Math.min(request.maxTokens || provider.maxTokens, provider.maxTokens),
      temperature: request.temperature || 0.7,
      stream: false
    };

    const response = await this.makeHTTPRequest(provider.endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      timeout: provider.timeout
    });

    return {
      content: response.choices[0].message.content,
      model: response.model,
      usage: response.usage,
      finishReason: response.choices[0].finish_reason
    };
  }

  async executeAnthropicRequest(provider, request, context) {
    const payload = {
      model: provider.model,
      max_tokens: Math.min(request.maxTokens || provider.maxTokens, provider.maxTokens),
      messages: this.formatMessages(request.messages),
      temperature: request.temperature || 0.7
    };

    const response = await this.makeHTTPRequest(provider.endpoint, {
      method: 'POST',
      headers: {
        'x-api-key': provider.apiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(payload),
      timeout: provider.timeout
    });

    return {
      content: response.content[0].text,
      model: response.model,
      usage: response.usage,
      finishReason: response.stop_reason
    };
  }

  async executeAzureOpenAIRequest(provider, request, context) {
    const payload = {
      messages: this.formatMessages(request.messages),
      max_tokens: Math.min(request.maxTokens || provider.maxTokens, provider.maxTokens),
      temperature: request.temperature || 0.7,
      stream: false
    };

    const response = await this.makeHTTPRequest(`${provider.endpoint}/openai/deployments/${provider.model}/chat/completions?api-version=2023-12-01-preview`, {
      method: 'POST',
      headers: {
        'api-key': provider.apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      timeout: provider.timeout
    });

    return {
      content: response.choices[0].message.content,
      model: response.model,
      usage: response.usage,
      finishReason: response.choices[0].finish_reason
    };
  }

  async makeHTTPRequest(url, options) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), options.timeout || 30000);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      
      throw error;
    }
  }

  formatMessages(messages) {
    return messages.map(msg => ({
      role: msg.role || 'user',
      content: msg.content
    }));
  }

  isProviderAvailable(providerName) {
    const provider = this.providers.get(providerName);
    const circuitBreaker = this.circuitBreakers.get(providerName);
    
    if (!provider || !provider.isHealthy) {
      return false;
    }

    // Check circuit breaker
    if (circuitBreaker.state === 'open') {
      const now = Date.now();
      if (now - circuitBreaker.lastFailure > circuitBreaker.timeout) {
        circuitBreaker.state = 'half-open';
        console.log(`Circuit breaker for ${providerName} moved to half-open`);
      } else {
        return false;
      }
    }

    return true;
  }

  checkRateLimit(providerName) {
    const rateLimit = this.rateLimits.get(providerName);
    if (!rateLimit) return true;

    const now = Date.now();
    const windowStart = now - rateLimit.window;
    
    // Clean old requests
    rateLimit.requests = rateLimit.requests.filter(time => time > windowStart);
    
    return rateLimit.requests.length < rateLimit.limit;
  }

  recordRateLimitUsage(providerName) {
    const rateLimit = this.rateLimits.get(providerName);
    if (rateLimit) {
      rateLimit.requests.push(Date.now());
    }
  }

  recordProviderFailure(providerName) {
    const provider = this.providers.get(providerName);
    const circuitBreaker = this.circuitBreakers.get(providerName);
    
    if (provider) {
      provider.consecutiveFailures++;
      
      if (provider.consecutiveFailures >= provider.maxConsecutiveFailures) {
        provider.isHealthy = false;
        console.warn(`Provider ${providerName} marked as unhealthy after ${provider.consecutiveFailures} failures`);
      }
    }

    if (circuitBreaker) {
      circuitBreaker.failures++;
      circuitBreaker.lastFailure = Date.now();
      
      if (circuitBreaker.failures >= circuitBreaker.threshold) {
        circuitBreaker.state = 'open';
        console.warn(`Circuit breaker opened for provider ${providerName}`);
      }
    }

    // Update metrics
    const currentFailures = this.metrics.providerFailures.get(providerName) || 0;
    this.metrics.providerFailures.set(providerName, currentFailures + 1);
  }

  resetCircuitBreaker(providerName) {
    const provider = this.providers.get(providerName);
    const circuitBreaker = this.circuitBreakers.get(providerName);
    
    if (provider) {
      provider.consecutiveFailures = 0;
      provider.isHealthy = true;
    }

    if (circuitBreaker) {
      circuitBreaker.failures = 0;
      circuitBreaker.state = 'closed';
    }
  }

  generateCacheKey(request, context) {
    const hash = crypto.createHash('sha256')
      .update(JSON.stringify({
        messages: request.messages,
        type: request.type,
        context: {
          tenantId: context.tenantId,
          userId: context.userId,
          dealId: context.dealId
        }
      }))
      .digest('hex');
    return `ai:${request.type}:${hash}`;
  }

  updateAverageResponseTime(duration) {
    const totalRequests = this.metrics.successfulRequests + this.metrics.failedRequests;
    this.metrics.averageResponseTime = 
      (this.metrics.averageResponseTime * (totalRequests - 1) + duration) / totalRequests;
  }

  startMetricsCollection() {
    // Collect and emit metrics every 30 seconds
    setInterval(() => {
      this.collectMetrics();
    }, 30000);

    // Health checks every 2 minutes
    setInterval(() => {
      this.performHealthChecks();
    }, 120000);
  }

  async collectMetrics() {
    const metrics = {
      ...this.metrics,
      activeRequests: this.activeRequests.size,
      providers: {},
      timestamp: Date.now()
    };

    // Add provider-specific metrics
    for (const [name, provider] of this.providers) {
      const circuitBreaker = this.circuitBreakers.get(name);
      const rateLimit = this.rateLimits.get(name);
      
      metrics.providers[name] = {
        isHealthy: provider.isHealthy,
        consecutiveFailures: provider.consecutiveFailures,
        circuitBreakerState: circuitBreaker.state,
        rateLimitUsage: rateLimit.requests.length,
        rateLimitCapacity: rateLimit.limit
      };
    }

    this.emit('metrics', metrics);

    // Store metrics in database for long-term analysis
    try {
      await this.storeMetrics(metrics);
    } catch (error) {
      console.error('Failed to store AI metrics:', error);
    }
  }

  async storeMetrics(metrics) {
    try {
      await connectionManager.executeQuery(
        'system', // Use system tenant for AI metrics
        `INSERT INTO ai_metrics (
          timestamp, total_requests, successful_requests, failed_requests,
          average_response_time, cache_hits, cache_misses, active_requests,
          provider_metrics
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          new Date(),
          metrics.totalRequests,
          metrics.successfulRequests,
          metrics.failedRequests,
          metrics.averageResponseTime,
          metrics.cacheHits,
          metrics.cacheMisses,
          metrics.activeRequests,
          JSON.stringify(metrics.providers)
        ],
        { type: 'write' }
      );
    } catch (error) {
      // Metrics storage failure shouldn't break the service
      console.error('AI metrics storage error:', error);
    }
  }

  async performHealthChecks() {
    console.log('🏥 Performing AI provider health checks...');
    
    const healthCheckPromises = Array.from(this.providers.keys()).map(async (providerName) => {
      try {
        await this.healthCheckProvider(providerName);
      } catch (error) {
        console.error(`Health check failed for ${providerName}:`, error.message);
      }
    });

    await Promise.allSettled(healthCheckPromises);
  }

  async healthCheckProvider(providerName) {
    const provider = this.providers.get(providerName);
    if (!provider) return;

    try {
      // Simple health check request
      const healthRequest = {
        messages: [{ role: 'user', content: 'ping' }],
        maxTokens: 10,
        type: 'health_check'
      };

      await this.executeProviderRequest(providerName, healthRequest, {});
      
      // Health check passed
      this.resetCircuitBreaker(providerName);
      provider.lastHealthCheck = Date.now();
      
      console.log(`✅ Health check passed for ${providerName}`);

    } catch (error) {
      this.recordProviderFailure(providerName);
      console.warn(`❌ Health check failed for ${providerName}: ${error.message}`);
    }
  }

  getStatus() {
    const providerStatus = {};
    
    for (const [name, provider] of this.providers) {
      const circuitBreaker = this.circuitBreakers.get(name);
      const rateLimit = this.rateLimits.get(name);
      
      providerStatus[name] = {
        isHealthy: provider.isHealthy,
        consecutiveFailures: provider.consecutiveFailures,
        lastHealthCheck: provider.lastHealthCheck,
        circuitBreakerState: circuitBreaker.state,
        rateLimitUsage: `${rateLimit.requests.length}/${rateLimit.limit}`,
        priority: provider.priority
      };
    }

    return {
      totalRequests: this.metrics.totalRequests,
      successRate: this.metrics.totalRequests > 0 
        ? (this.metrics.successfulRequests / this.metrics.totalRequests * 100).toFixed(2) + '%'
        : '0%',
      averageResponseTime: Math.round(this.metrics.averageResponseTime) + 'ms',
      cacheHitRate: this.metrics.totalRequests > 0
        ? (this.metrics.cacheHits / (this.metrics.cacheHits + this.metrics.cacheMisses) * 100).toFixed(2) + '%'
        : '0%',
      activeRequests: this.activeRequests.size,
      providers: providerStatus,
      fallbackChain: this.fallbackChain
    };
  }

  // Specialized methods for different AI tasks
  async analyzeDeal(dealData, context) {
    return this.processRequest({
      type: 'deal_analysis',
      messages: [{
        role: 'system',
        content: 'You are an expert private equity analyst. Analyze the provided deal data and provide insights on valuation, risks, and opportunities.'
      }, {
        role: 'user',
        content: `Please analyze this deal: ${JSON.stringify(dealData)}`
      }],
      maxTokens: 2000
    }, context);
  }

  async generateFinancialModel(dealData, assumptions, context) {
    return this.processRequest({
      type: 'financial_modeling',
      messages: [{
        role: 'system',
        content: 'You are a financial modeling expert. Generate detailed financial projections based on the provided data and assumptions.'
      }, {
        role: 'user',
        content: `Generate financial model for: ${JSON.stringify({ dealData, assumptions })}`
      }],
      maxTokens: 3000
    }, context);
  }

  async performMarketResearch(industry, geography, context) {
    return this.processRequest({
      type: 'market_research',
      messages: [{
        role: 'system',
        content: 'You are a market research analyst. Provide comprehensive market analysis for the specified industry and geography.'
      }, {
        role: 'user',
        content: `Perform market research for ${industry} in ${geography}`
      }],
      maxTokens: 2500
    }, context);
  }
}

// Singleton instance
export const aiOrchestrator = new AIOrchestrator();
export default AIOrchestrator;