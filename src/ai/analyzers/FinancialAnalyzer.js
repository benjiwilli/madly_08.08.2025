/**
 * Financial Analyzer
 * Provides financial analysis capabilities for deal intelligence
 */

export class FinancialAnalyzer {
  constructor(config = {}) {
    this.config = {
      enableDeepAnalysis: false,
      riskThreshold: 0.7,
      ...config
    };
  }

  /**
   * Analyze financial data for a deal
   * @param {Object} data - Financial data to analyze
   * @returns {Promise<Object>} Analysis results
   */
  async analyze(data) {
    try {
      const metrics = this.calculateMetrics(data);
      const riskScore = this.assessRisk(data);
      const recommendations = this.generateRecommendations(metrics, riskScore);

      return {
        score: this.calculateOverallScore(metrics, riskScore),
        metrics,
        riskScore,
        recommendations,
        confidence: this.calculateConfidence(data),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Financial analysis failed:', error);
      return {
        score: 0.5,
        metrics: {},
        riskScore: 0.5,
        recommendations: [],
        confidence: 0.1,
        error: error.message
      };
    }
  }

  /**
   * Calculate key financial metrics
   * @param {Object} data - Financial data
   * @returns {Object} Calculated metrics
   */
  calculateMetrics(data) {
    const revenue = data.revenue || 0;
    const expenses = data.expenses || 0;
    const assets = data.assets || 0;
    const liabilities = data.liabilities || 0;

    return {
      profitMargin: revenue > 0 ? (revenue - expenses) / revenue : 0,
      debtToEquity: assets > 0 ? liabilities / (assets - liabilities) : 0,
      currentRatio: data.currentAssets && data.currentLiabilities ? 
        data.currentAssets / data.currentLiabilities : 1,
      returnOnAssets: assets > 0 ? (revenue - expenses) / assets : 0
    };
  }

  /**
   * Assess financial risk
   * @param {Object} data - Financial data
   * @returns {number} Risk score (0-1)
   */
  assessRisk(data) {
    const factors = [];
    
    // Revenue volatility
    if (data.revenueHistory && data.revenueHistory.length > 1) {
      const volatility = this.calculateVolatility(data.revenueHistory);
      factors.push(Math.min(volatility, 1));
    }

    // Debt levels
    const debtRatio = data.liabilities && data.assets ? 
      data.liabilities / data.assets : 0.5;
    factors.push(Math.min(debtRatio, 1));

    // Cash flow
    const cashFlow = data.cashFlow || 0;
    factors.push(cashFlow < 0 ? 0.8 : 0.2);

    return factors.length > 0 ? 
      factors.reduce((sum, factor) => sum + factor, 0) / factors.length : 0.5;
  }

  /**
   * Generate financial recommendations
   * @param {Object} metrics - Calculated metrics
   * @param {number} riskScore - Risk assessment score
   * @returns {Array} List of recommendations
   */
  generateRecommendations(metrics, riskScore) {
    const recommendations = [];

    if (metrics.profitMargin < 0.1) {
      recommendations.push({
        type: 'profitability',
        priority: 'high',
        message: 'Profit margin is below industry standards',
        action: 'Review cost structure and pricing strategy'
      });
    }

    if (metrics.debtToEquity > 0.6) {
      recommendations.push({
        type: 'leverage',
        priority: 'medium',
        message: 'High debt-to-equity ratio detected',
        action: 'Consider debt restructuring or equity injection'
      });
    }

    if (riskScore > this.config.riskThreshold) {
      recommendations.push({
        type: 'risk',
        priority: 'high',
        message: 'High financial risk identified',
        action: 'Conduct thorough due diligence before proceeding'
      });
    }

    return recommendations;
  }

  /**
   * Calculate overall financial score
   * @param {Object} metrics - Financial metrics
   * @param {number} riskScore - Risk score
   * @returns {number} Overall score (0-1)
   */
  calculateOverallScore(metrics, riskScore) {
    const weights = {
      profitability: 0.3,
      leverage: 0.2,
      liquidity: 0.2,
      efficiency: 0.15,
      risk: 0.15
    };

    const profitabilityScore = Math.max(0, Math.min(1, metrics.profitMargin * 10));
    const leverageScore = Math.max(0, Math.min(1, 1 - metrics.debtToEquity));
    const liquidityScore = Math.max(0, Math.min(1, metrics.currentRatio / 2));
    const efficiencyScore = Math.max(0, Math.min(1, metrics.returnOnAssets * 10));
    const riskScoreAdjusted = 1 - riskScore;

    return (
      profitabilityScore * weights.profitability +
      leverageScore * weights.leverage +
      liquidityScore * weights.liquidity +
      efficiencyScore * weights.efficiency +
      riskScoreAdjusted * weights.risk
    );
  }

  /**
   * Calculate confidence level of analysis
   * @param {Object} data - Input data
   * @returns {number} Confidence score (0-1)
   */
  calculateConfidence(data) {
    let confidence = 0.5; // Base confidence
    
    // Increase confidence based on data completeness
    const requiredFields = ['revenue', 'expenses', 'assets', 'liabilities'];
    const completedFields = requiredFields.filter(field => data[field] !== undefined).length;
    confidence += (completedFields / requiredFields.length) * 0.3;

    // Historical data improves confidence
    if (data.revenueHistory && data.revenueHistory.length > 2) {
      confidence += 0.2;
    }

    return Math.min(1, confidence);
  }

  /**
   * Calculate volatility of a time series
   * @param {Array} values - Array of numerical values
   * @returns {number} Volatility measure
   */
  calculateVolatility(values) {
    if (values.length < 2) return 0;

    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    
    return Math.sqrt(variance) / mean;
  }
}
