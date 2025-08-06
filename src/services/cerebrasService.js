/**
 * Cerebras AI Service
 * Handles AI/ML interactions through Cerebras API
 * Supports the new OpenAI-compatible Cerebras models
 */

import { getEnvVar } from '../utils/env.js';

class CerebrasService {
  constructor() {
    this.apiKey = getEnvVar('CEREBRAS_API_KEY');
    this.baseUrl = getEnvVar('CEREBRAS_BASE_URL', 'https://api.cerebras.ai/v1');
    this.defaultModel = getEnvVar('CEREBRAS_DEFAULT_MODEL', 'cerebras/cerebras-2.1');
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
    
    if (!this.apiKey || this.apiKey === 'your_cerebras_api_key_here') {
      console.warn('🔧 Cerebras API key not configured. Running in offline mode with mock data.');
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
        console.log('✅ Cerebras service initialized successfully');
        return true;
      } else {
        console.warn('🔧 Cerebras API test failed. Running in offline mode:', testResponse.error);
        this.isInitialized = false;
        this.isOfflineMode = true;
        return false;
      }
    } catch (error) {
      console.warn('🔧 Cerebras service initialization error. Running in offline mode:', error.message);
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
          'Content-Type': 'application/json'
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

    // Check rate limits
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }

    // Check cache first
    const cacheKey = this.generateCacheKey(messages, options);
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      if (Date.now() - cached.timestamp < this.cacheExpiry) {
        return cached.data;
      }
      this.cache.delete(cacheKey);
    }

    // If offline mode, return mock response
    if (this.isOfflineMode) {
      return this.generateMockResponse(messages);
    }

    const model = options.model || this.defaultModel;
    const requestBody = {
      model: model,
      messages: messages,
      max_tokens: options.max_tokens || 1000,
      temperature: options.temperature || 0.7,
      stream: options.stream || false
    };

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      if (options.stream) {
        return this.handleStreamResponse(response);
      } else {
        const data = await response.json();
        
        // Cache the response
        this.cache.set(cacheKey, {
          data: data,
          timestamp: Date.now()
        });

        return data;
      }
    } catch (error) {
      console.error('Cerebras API error:', error);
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
   * Generate deal insights using Cerebras GPT-OSS-120B
   * Leverages the model's advanced reasoning capabilities
   */
  async generateDealInsights(dealData, context = {}) {
    const messages = [
      {
        role: 'system',
        content: `You are an expert investment analyst with deep expertise in deal analysis, financial modeling, and market intelligence. 
        
You excel at:
- Complex reasoning and analysis
- Identifying key risk factors and opportunities
- Providing actionable insights with clear rationale
- Understanding market dynamics and competitive landscapes
- Evaluating financial metrics and growth potential

Use your advanced reasoning capabilities to provide comprehensive, well-structured analysis.`
      },
      {
        role: 'user',
        content: `Please perform a comprehensive deal analysis using advanced reasoning. 

Deal Data:
${JSON.stringify(dealData, null, 2)}

Additional Context:
${JSON.stringify(context, null, 2)}

Provide your analysis with:
1. Executive Summary
2. Key Strengths and Opportunities
3. Risk Assessment
4. Market Position Analysis
5. Financial Health Evaluation
6. Strategic Recommendations
7. Investment Thesis`
      }
    ];

    try {
      const response = await this.chatCompletion(messages, {
        max_tokens: 2000,
        temperature: 0.2
      });

      return {
        success: true,
        insights: response.choices[0].message.content,
        model: response.model,
        usage: response.usage
      };
    } catch (error) {
      console.error('Error generating deal insights:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate financial analysis using GPT-OSS-120B
   * Leverages advanced reasoning for complex financial modeling
   */
  async generateFinancialAnalysis(financialData, analysisType = 'comprehensive') {
    const messages = [
      {
        role: 'system',
        content: `You are a senior financial analyst with expertise in:
- Advanced financial modeling and valuation
- Complex reasoning and quantitative analysis
- Risk assessment and scenario modeling
- Industry benchmarking and competitive analysis
- Strategic financial planning and recommendations

Use your advanced reasoning capabilities to provide deep, analytical insights.`
      },
      {
        role: 'user',
        content: `Please perform a ${analysisType} financial analysis using advanced reasoning and quantitative methods.

Financial Data:
${JSON.stringify(financialData, null, 2)}

Provide a structured analysis including:
1. Financial Health Assessment
2. Key Performance Indicators (KPIs)
3. Risk Analysis and Mitigation Strategies
4. Cash Flow Analysis
5. Profitability and Efficiency Metrics
6. Comparative Industry Analysis
7. Strategic Recommendations
8. Financial Projections and Scenarios`
      }
    ];

    try {
      const response = await this.chatCompletion(messages, {
        max_tokens: 2500,
        temperature: 0.1
      });

      return {
        success: true,
        analysis: response.choices[0].message.content,
        model: response.model,
        usage: response.usage
      };
    } catch (error) {
      console.error('Error generating financial analysis:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Check rate limits
   */
  checkRateLimit() {
    const now = Date.now();
    if (now - this.rateLimit.lastResetTime >= 60000) {
      this.rateLimit.requestsThisMinute = 0;
      this.rateLimit.lastResetTime = now;
    }

    if (this.rateLimit.requestsThisMinute >= this.rateLimit.requestsPerMinute) {
      return false;
    }

    this.rateLimit.requestsThisMinute++;
    return true;
  }

  /**
   * Generate cache key
   */
  generateCacheKey(messages, options) {
    return JSON.stringify({ messages, options });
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
    const lastMessage = messages[messages.length - 1];
    const mockContent = `This is a mock response from Cerebras AI (offline mode). You asked: "${lastMessage.content}". Please configure your CEREBRAS_API_KEY to use the real API.`;

    return {
      id: 'mock-cerebras-response',
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: this.defaultModel,
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: mockContent
          },
          finish_reason: 'stop'
        }
      ],
      usage: {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0
      }
    };
  }

  /**
   * Generate code assistance using GPT-OSS-120B
   * Leverages the model's coding expertise and reasoning capabilities
   */
  async generateCodeAssistance(codeContext, task, language = 'javascript') {
    const messages = [
      {
        role: 'system',
        content: `You are an expert software engineer with deep expertise in ${language} and software development best practices.

You excel at:
- Complex code analysis and reasoning
- Debugging and problem-solving
- Code optimization and refactoring
- Architecture design and patterns
- Performance analysis and improvements
- Security best practices

Provide clear, well-documented, and production-ready code solutions.`
      },
      {
        role: 'user',
        content: `Please provide coding assistance for the following task:

Task: ${task}

Code Context:
${codeContext}

Please provide:
1. Analysis of the current code/problem
2. Solution with clear explanations
3. Optimized code implementation
4. Best practices and recommendations
5. Potential improvements or alternatives`
      }
    ];

    try {
      const response = await this.chatCompletion(messages, {
        max_tokens: 3000,
        temperature: 0.1
      });

      return {
        success: true,
        assistance: response.choices[0].message.content,
        model: response.model,
        usage: response.usage
      };
    } catch (error) {
      console.error('Error generating code assistance:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate research analysis using GPT-OSS-120B
   * Leverages the model's reasoning capabilities for complex research tasks
   */
  async generateResearchAnalysis(researchData, analysisType = 'comprehensive') {
    const messages = [
      {
        role: 'system',
        content: `You are a research analyst with expertise in:
- Complex data analysis and interpretation
- Scientific reasoning and methodology
- Market research and competitive intelligence
- Trend analysis and forecasting
- Statistical analysis and modeling

Use your advanced reasoning capabilities to provide deep, analytical insights.`
      },
      {
        role: 'user',
        content: `Please perform a ${analysisType} research analysis using advanced reasoning.

Research Data:
${JSON.stringify(researchData, null, 2)}

Provide a structured analysis including:
1. Executive Summary
2. Key Findings and Insights
3. Data Analysis and Interpretation
4. Trend Analysis
5. Competitive Landscape
6. Strategic Implications
7. Recommendations and Next Steps`
      }
    ];

    try {
      const response = await this.chatCompletion(messages, {
        max_tokens: 2500,
        temperature: 0.2
      });

      return {
        success: true,
        analysis: response.choices[0].message.content,
        model: response.model,
        usage: response.usage
      };
    } catch (error) {
      console.error('Error generating research analysis:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get service status
   */
  getStatus() {
    return {
      initialized: this.isInitialized,
      offlineMode: this.isOfflineMode,
      apiKeyConfigured: !!this.apiKey && this.apiKey !== 'your_cerebras_api_key_here',
      baseUrl: this.baseUrl,
      defaultModel: this.defaultModel,
      cacheSize: this.cache.size,
      rateLimitRemaining: this.rateLimit.requestsPerMinute - this.rateLimit.requestsThisMinute
    };
  }
}

// Create singleton instance
const cerebrasService = new CerebrasService();

export default cerebrasService; 