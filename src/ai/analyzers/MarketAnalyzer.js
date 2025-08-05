/**
 * Market Analyzer
 * Provides market analysis capabilities for deal intelligence
 */

export class MarketAnalyzer {
  constructor(config = {}) {
    this.config = {
      enableTrendAnalysis: true,
      marketDepthThreshold: 0.6,
      ...config
    };
  }

  /**
   * Analyze market conditions for a deal
   * @param {Object} data - Market data to analyze
   * @returns {Promise<Object>} Analysis results
   */
  async analyze(data) {
    try {
      const marketSize = this.calculateMarketSize(data);
      const competitionAnalysis = this.analyzeCompetition(data);
      const trends = this.analyzeTrends(data);
      const positioning = this.analyzePositioning(data);

      return {
        score: this.calculateMarketScore(marketSize, competitionAnalysis, trends, positioning),
        marketSize,
        competition: competitionAnalysis,
        trends,
        positioning,
        recommendations: this.generateRecommendations(marketSize, competitionAnalysis, trends),
        confidence: this.calculateConfidence(data),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Market analysis failed:', error);
      return {
        score: 0.5,
        marketSize: { tam: 0, sam: 0, som: 0 },
        competition: { intensity: 0.5, barriers: 0.5 },
        trends: [],
        positioning: { strength: 0.5 },
        recommendations: [],
        confidence: 0.1,
        error: error.message
      };
    }
  }

  /**
   * Calculate market size metrics
   * @param {Object} data - Market data
   * @returns {Object} Market size analysis
   */
  calculateMarketSize(data) {
    const tam = data.totalAddressableMarket || 0;
    const sam = data.serviceableAddressableMarket || tam * 0.1;
    const som = data.serviceableObtainableMarket || sam * 0.01;

    return {
      tam, // Total Addressable Market
      sam, // Serviceable Addressable Market  
      som, // Serviceable Obtainable Market
      growth: data.marketGrowthRate || 0.05,
      maturity: this.assessMarketMaturity(data)
    };
  }

  /**
   * Analyze competitive landscape
   * @param {Object} data - Competition data
   * @returns {Object} Competition analysis
   */
  analyzeCompetition(data) {
    const competitors = data.competitors || [];
    const marketShare = data.marketShare || 0;

    const intensity = this.calculateCompetitiveIntensity(competitors);
    const barriers = this.assessBarriersToEntry(data);
    const differentiation = this.analyzeDifferentiation(data);

    return {
      intensity,
      barriers,
      differentiation,
      marketShare,
      competitorCount: competitors.length,
      topCompetitors: competitors.slice(0, 5),
      threats: this.identifyThreats(competitors, data)
    };
  }

  /**
   * Analyze market trends
   * @param {Object} data - Trend data
   * @returns {Array} Identified trends
   */
  analyzeTrends(data) {
    const trends = [];

    // Technology trends
    if (data.technologyAdoption && data.technologyAdoption.length > 0) {
      trends.push({
        type: 'technology',
        direction: this.calculateTrendDirection(data.technologyAdoption),
        impact: 'high',
        timeframe: 'short-term'
      });
    }

    // Consumer behavior trends
    if (data.consumerBehavior) {
      trends.push({
        type: 'consumer',
        direction: data.consumerBehavior.shift || 'stable',
        impact: 'medium',
        timeframe: 'medium-term'
      });
    }

    // Regulatory trends
    if (data.regulatoryChanges && data.regulatoryChanges.length > 0) {
      trends.push({
        type: 'regulatory',
        direction: 'changing',
        impact: 'high',
        timeframe: 'long-term'
      });
    }

    return trends;
  }

  /**
   * Analyze market positioning
   * @param {Object} data - Positioning data
   * @returns {Object} Positioning analysis
   */
  analyzePositioning(data) {
    const brandStrength = data.brandRecognition || 0.5;
    const customerLoyalty = data.customerRetention || 0.5;
    const pricePosition = this.analyzePricePosition(data);

    return {
      strength: (brandStrength + customerLoyalty + pricePosition) / 3,
      brandStrength,
      customerLoyalty,
      pricePosition,
      uniqueValueProposition: data.valueProposition || 'Not defined',
      targetSegments: data.targetMarkets || []
    };
  }

  /**
   * Calculate competitive intensity
   * @param {Array} competitors - List of competitors
   * @returns {number} Intensity score (0-1)
   */
  calculateCompetitiveIntensity(competitors) {
    if (competitors.length === 0) return 0.2;
    if (competitors.length < 3) return 0.4;
    if (competitors.length < 10) return 0.6;
    return 0.8;
  }

  /**
   * Assess barriers to entry
   * @param {Object} data - Market data
   * @returns {number} Barrier height (0-1)
   */
  assessBarriersToEntry(data) {
    let barrierScore = 0.5; // Base score

    // Capital requirements
    if (data.capitalRequirements === 'high') barrierScore += 0.2;
    else if (data.capitalRequirements === 'low') barrierScore -= 0.2;

    // Regulatory requirements
    if (data.regulatoryComplexity === 'high') barrierScore += 0.2;
    else if (data.regulatoryComplexity === 'low') barrierScore -= 0.1;

    // Network effects
    if (data.networkEffects === 'strong') barrierScore += 0.3;

    return Math.max(0, Math.min(1, barrierScore));
  }

  /**
   * Analyze price positioning
   * @param {Object} data - Pricing data
   * @returns {number} Price position score (0-1)
   */
  analyzePricePosition(data) {
    const averagePrice = data.averageMarketPrice || 100;
    const companyPrice = data.price || averagePrice;

    if (companyPrice < averagePrice * 0.8) return 0.3; // Low price
    if (companyPrice > averagePrice * 1.2) return 0.9; // Premium price
    return 0.6; // Market price
  }

  /**
   * Calculate overall market score
   * @param {Object} marketSize - Market size data
   * @param {Object} competition - Competition analysis
   * @param {Array} trends - Market trends
   * @param {Object} positioning - Positioning analysis
   * @returns {number} Overall market score (0-1)
   */
  calculateMarketScore(marketSize, competition, trends, positioning) {
    const weights = {
      size: 0.25,
      growth: 0.2,
      competition: 0.25,
      positioning: 0.2,
      trends: 0.1
    };

    const sizeScore = Math.min(1, marketSize.tam / 1000000000); // Normalize to billions
    const growthScore = Math.min(1, marketSize.growth * 10);
    const competitionScore = 1 - competition.intensity;
    const positioningScore = positioning.strength;
    const trendsScore = trends.length > 0 ? 
      trends.filter(t => t.direction === 'positive').length / trends.length : 0.5;

    return (
      sizeScore * weights.size +
      growthScore * weights.growth +
      competitionScore * weights.competition +
      positioningScore * weights.positioning +
      trendsScore * weights.trends
    );
  }

  /**
   * Generate market recommendations
   * @param {Object} marketSize - Market size data
   * @param {Object} competition - Competition analysis
   * @param {Array} trends - Market trends
   * @returns {Array} List of recommendations
   */
  generateRecommendations(marketSize, competition, trends) {
    const recommendations = [];

    if (marketSize.growth < 0.02) {
      recommendations.push({
        type: 'growth',
        priority: 'medium',
        message: 'Low market growth rate detected',
        action: 'Consider market expansion or adjacent opportunities'
      });
    }

    if (competition.intensity > 0.7) {
      recommendations.push({
        type: 'competition',
        priority: 'high',
        message: 'Highly competitive market environment',
        action: 'Focus on differentiation and unique value proposition'
      });
    }

    const negativeTrends = trends.filter(t => t.direction === 'negative');
    if (negativeTrends.length > 0) {
      recommendations.push({
        type: 'trends',
        priority: 'high',
        message: 'Negative market trends identified',
        action: 'Develop strategies to mitigate trend impact'
      });
    }

    return recommendations;
  }

  /**
   * Calculate confidence in market analysis
   * @param {Object} data - Input data
   * @returns {number} Confidence score (0-1)
   */
  calculateConfidence(data) {
    let confidence = 0.5;

    // Data completeness
    const requiredFields = ['totalAddressableMarket', 'competitors', 'marketGrowthRate'];
    const completedFields = requiredFields.filter(field => data[field] !== undefined).length;
    confidence += (completedFields / requiredFields.length) * 0.3;

    // Historical data
    if (data.historicalData && data.historicalData.length > 2) {
      confidence += 0.2;
    }

    return Math.min(1, confidence);
  }

  /**
   * Assess market maturity
   * @param {Object} data - Market data
   * @returns {string} Maturity stage
   */
  assessMarketMaturity(data) {
    const growth = data.marketGrowthRate || 0.05;
    
    if (growth > 0.2) return 'emerging';
    if (growth > 0.1) return 'growth';
    if (growth > 0.02) return 'mature';
    return 'declining';
  }

  /**
   * Calculate trend direction
   * @param {Array} dataPoints - Historical data points
   * @returns {string} Trend direction
   */
  calculateTrendDirection(dataPoints) {
    if (dataPoints.length < 2) return 'stable';
    
    const recent = dataPoints.slice(-3);
    const older = dataPoints.slice(0, -3);
    
    const recentAvg = recent.reduce((sum, val) => sum + val, 0) / recent.length;
    const olderAvg = older.length > 0 ? 
      older.reduce((sum, val) => sum + val, 0) / older.length : recentAvg;
    
    if (recentAvg > olderAvg * 1.1) return 'positive';
    if (recentAvg < olderAvg * 0.9) return 'negative';
    return 'stable';
  }

  /**
   * Analyze differentiation factors
   * @param {Object} data - Company data
   * @returns {Object} Differentiation analysis
   */
  analyzeDifferentiation(data) {
    return {
      technologyAdvantage: data.technologyDifferentiation || 0.5,
      brandRecognition: data.brandStrength || 0.5,
      customerExperience: data.customerSatisfaction || 0.5,
      pricingStrategy: data.pricingAdvantage || 0.5
    };
  }

  /**
   * Identify competitive threats
   * @param {Array} competitors - List of competitors
   * @param {Object} data - Market data
   * @returns {Array} Identified threats
   */
  identifyThreats(competitors, data) {
    const threats = [];

    // Large competitors
    const largeCompetitors = competitors.filter(c => c.marketShare > 0.1);
    if (largeCompetitors.length > 0) {
      threats.push({
        type: 'established_players',
        severity: 'high',
        description: 'Large competitors with significant market share'
      });
    }

    // New entrants
    if (data.newEntrants && data.newEntrants.length > 2) {
      threats.push({
        type: 'new_entrants',
        severity: 'medium',
        description: 'Multiple new players entering the market'
      });
    }

    return threats;
  }
}
