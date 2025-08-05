/**
 * OpenRouter AI Service
 * Handles all AI/ML interactions through OpenRouter API
 * Supports multiple models, streaming, and advanced features
 */

import { getEnvVar } from '../utils/env';

class OpenRouterService {
  constructor() {
    this.apiKey = getEnvVar('VITE_OPENROUTER_API_KEY');
    this.defaultModel = getEnvVar('VITE_OPENROUTER_DEFAULT_MODEL', 'openrouter/horizon-beta');
    this.baseUrl = 'https://openrouter.ai/api/v1';
    this.isInitialized = null; // null = not attempted, true = online, false = offline
    this.isOfflineMode = false;
    this.requestQueue = [];
    this.isProcessingQueue = false;
    
    // Rate limiting
    this.rateLimit = {
      requestsPerMinute: 60,
      requestsThisMinute: 0,
      lastResetTime: Date.now()
    };
    
    // Cache for responses
    this.cache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Initialize the service
   */
  async initialize() {
    // Prevent multiple initializations
    if (this.isInitialized !== null) {
      return this.isInitialized;
    }
    
    if (!this.apiKey || this.apiKey === 'sk-or-v1-demo-key' || this.apiKey.includes('demo')) {
      console.warn('🔧 OpenRouter API key not configured. Running in offline mode with mock data.');
      this.isInitialized = false;
      this.isOfflineMode = true;
      return false;
    }

    try {
      // Test the API connection
      const testResponse = await this.testConnection();
      if (testResponse.success) {
        this.isInitialized = true;
        this.isOfflineMode = false;
        console.log('✅ OpenRouter service initialized successfully');
        return true;
      } else {
        console.warn('🔧 OpenRouter API test failed. Running in offline mode:', testResponse.error);
        this.isInitialized = false;
        this.isOfflineMode = true;
        return false;
      }
    } catch (error) {
      console.warn('🔧 OpenRouter service initialization error. Running in offline mode:', error.message);
      this.isInitialized = false;
      this.isOfflineMode = true;
      return false;
    }
  }

  /**
   * Test API connection
   */
  async testConnection() {
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'CPP DealLab'
        }
      });

      if (response.ok) {
        const data = await response.json();
        return { success: true, models: data.data };
      } else {
        return { success: false, error: `HTTP ${response.status}: ${response.statusText}` };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Send a chat completion request
   */
  async chatCompletion(messages, options = {}) {
    // Ensure initialization has been attempted
    if (this.isInitialized === null) {
      await this.initialize();
    }
    
    if (!this.isInitialized || this.isOfflineMode) {
      // Return mock response when API is not available
      return {
        choices: [{
          message: {
            content: this.generateMockResponse(messages),
            role: 'assistant'
          }
        }],
        usage: {
          prompt_tokens: 100,
          completion_tokens: 50,
          total_tokens: 150
        },
        model: 'mock-model'
      };
    }

    const {
      model = this.defaultModel,
      temperature = 0.7,
      maxTokens = 1000,
      stream = false,
      useCache = true
    } = options;

    // Check cache first
    const cacheKey = this.generateCacheKey(messages, options);
    if (useCache && this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < this.cacheExpiry) {
        return cached.data;
      }
      this.cache.delete(cacheKey);
    }

    // Rate limiting check
    await this.checkRateLimit();

    const requestBody = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream
    };

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'CPP DealLab'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      if (stream) {
        return this.handleStreamResponse(response);
      } else {
        const data = await response.json();
        
        // Cache the response
        if (useCache) {
          this.cache.set(cacheKey, {
            data,
            timestamp: Date.now()
          });
        }

        return data;
      }
    } catch (error) {
      console.error('OpenRouter API error:', error);
      throw error;
    }
  }

  /**
   * Handle streaming responses
   */
  async handleStreamResponse(response) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    return new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') {
                  controller.close();
                  break;
                }
                try {
                  const parsed = JSON.parse(data);
                  controller.enqueue(parsed);
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
        } catch (error) {
          controller.error(error);
        }
      }
    });
  }

  /**
   * Generate insights for deal analysis
   */
  async generateDealInsights(dealData, context = {}) {
    const messages = [
      {
        role: 'system',
        content: `You are an expert financial analyst specializing in private equity and M&A transactions. 
        Analyze the provided deal data and generate comprehensive insights including:
        - Risk assessment
        - Valuation considerations
        - Market positioning
        - Due diligence priorities
        - Strategic recommendations
        
        Be concise, professional, and actionable.`
      },
      {
        role: 'user',
        content: `Analyze this deal data and provide insights:
        
        Deal Information:
        ${JSON.stringify(dealData, null, 2)}
        
        Context:
        ${JSON.stringify(context, null, 2)}
        
        Please provide structured insights in JSON format with the following structure:
        {
          "riskAssessment": { "score": 1-10, "keyRisks": [], "mitigation": [] },
          "valuationInsights": { "methodologies": [], "keyDrivers": [], "considerations": [] },
          "marketAnalysis": { "positioning": "", "opportunities": [], "threats": [] },
          "dueDiligence": { "priorities": [], "redFlags": [], "recommendations": [] },
          "strategicRecommendations": []
        }`
      }
    ];

    try {
      const response = await this.chatCompletion(messages, {
        temperature: 0.3,
        maxTokens: 2000
      });

      if (response.choices && response.choices[0]) {
        const content = response.choices[0].message.content;
        try {
          return JSON.parse(content);
        } catch (e) {
          // If JSON parsing fails, return the raw content
          return { rawInsights: content };
        }
      }
    } catch (error) {
      console.error('Error generating deal insights:', error);
      throw error;
    }
  }

  /**
   * Generate financial analysis
   */
  async generateFinancialAnalysis(financialData, analysisType = 'comprehensive') {
    const messages = [
      {
        role: 'system',
        content: `You are a financial modeling expert. Analyze the provided financial data and generate insights based on the requested analysis type.`
      },
      {
        role: 'user',
        content: `Perform ${analysisType} financial analysis on this data:
        
        ${JSON.stringify(financialData, null, 2)}
        
        Provide analysis in JSON format with key metrics, trends, and insights.`
      }
    ];

    try {
      const response = await this.chatCompletion(messages, {
        temperature: 0.2,
        maxTokens: 1500
      });

      if (response.choices && response.choices[0]) {
        const content = response.choices[0].message.content;
        try {
          return JSON.parse(content);
        } catch (e) {
          return { rawAnalysis: content };
        }
      }
    } catch (error) {
      console.error('Error generating financial analysis:', error);
      throw error;
    }
  }

  /**
   * Generate workflow recommendations
   */
  async generateWorkflowRecommendations(context, currentWorkflow = null) {
    const messages = [
      {
        role: 'system',
        content: `You are a workflow optimization expert. Analyze the current workflow and context to provide recommendations for improvement.`
      },
      {
        role: 'user',
        content: `Analyze this workflow context and provide recommendations:
        
        Context: ${JSON.stringify(context, null, 2)}
        Current Workflow: ${currentWorkflow ? JSON.stringify(currentWorkflow, null, 2) : 'None'}
        
        Provide recommendations in JSON format with:
        {
          "efficiency": [],
          "automation": [],
          "bestPractices": [],
          "nextSteps": []
        }`
      }
    ];

    try {
      const response = await this.chatCompletion(messages, {
        temperature: 0.4,
        maxTokens: 1200
      });

      if (response.choices && response.choices[0]) {
        const content = response.choices[0].message.content;
        try {
          return JSON.parse(content);
        } catch (e) {
          return { rawRecommendations: content };
        }
      }
    } catch (error) {
      console.error('Error generating workflow recommendations:', error);
      throw error;
    }
  }

  /**
   * Check and enforce rate limiting
   */
  async checkRateLimit() {
    const now = Date.now();
    
    // Reset counter if a minute has passed
    if (now - this.rateLimit.lastResetTime >= 60000) {
      this.rateLimit.requestsThisMinute = 0;
      this.rateLimit.lastResetTime = now;
    }

    // Check if we're at the limit
    if (this.rateLimit.requestsThisMinute >= this.rateLimit.requestsPerMinute) {
      const waitTime = 60000 - (now - this.rateLimit.lastResetTime);
      throw new Error(`Rate limit exceeded. Please wait ${Math.ceil(waitTime / 1000)} seconds.`);
    }

    this.rateLimit.requestsThisMinute++;
  }

  /**
   * Generate cache key for requests
   */
  generateCacheKey(messages, options) {
    const keyData = {
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      model: options.model || this.defaultModel,
      temperature: options.temperature || 0.7,
      maxTokens: options.maxTokens || 1000
    };
    return btoa(JSON.stringify(keyData));
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Generate mock response for offline mode
   */
  generateMockResponse(messages) {
    const lastMessage = messages[messages.length - 1]?.content || '';
    
    // Simple mock responses based on content
    if (lastMessage.toLowerCase().includes('pattern')) {
      return 'Based on the data analysis, I can identify several key patterns including trending metrics, user behavior flows, and performance indicators.';
    } else if (lastMessage.toLowerCase().includes('analytic')) {
      return 'The analytics show positive trends with opportunities for optimization in key performance areas.';
    } else if (lastMessage.toLowerCase().includes('recommend')) {
      return 'I recommend focusing on data-driven insights and user experience improvements based on current metrics.';
    } else {
      return 'This is a mock response for development. Please configure the OpenRouter API key for full AI functionality.';
    }
  }

  /**
   * Get service status
   */
  getStatus() {
    return {
      initialized: this.isInitialized,
      apiKeyConfigured: !!this.apiKey,
      baseUrl: this.baseUrl,
      defaultModel: this.defaultModel,
      rateLimit: { ...this.rateLimit },
      cacheSize: this.cache.size
    };
  }
}

// Create singleton instance
const openRouterService = new OpenRouterService();

export default openRouterService;