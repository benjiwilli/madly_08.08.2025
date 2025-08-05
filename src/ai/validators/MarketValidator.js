/**
 * Market Validator
 * Validates market-related assumptions and data
 */

export class MarketValidator {
  constructor(config = {}) {
    this.config = {
      dataQualityThreshold: 0.7,
      enableBenchmarking: true,
      ...config
    };
  }

  /**
   * Validate market data and assumptions
   * @param {Object} marketData - Market data to validate
   * @returns {Promise<Object>} Validation results
   */
  async validate(marketData) {
    try {
      const sizeValidation = this.validateMarketSize(marketData.size);
      const growthValidation = this.validateGrowthProjections(marketData.growth);
      const competitionValidation = this.validateCompetitionData(marketData.competition);
      const trendsValidation = this.validateTrends(marketData.trends);

      return {
        overall: this.calculateOverallValidation([sizeValidation, growthValidation, competitionValidation, trendsValidation]),
        marketSize: sizeValidation,
        growth: growthValidation,
        competition: competitionValidation,
        trends: trendsValidation,
        recommendations: this.generateMarketRecommendations([sizeValidation, growthValidation, competitionValidation, trendsValidation]),
        dataQuality: this.assessDataQuality(marketData),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Market validation failed:', error);
      return {
        overall: 0.5,
        marketSize: { confidence: 0.5 },
        growth: { confidence: 0.5 },
        competition: { confidence: 0.5 },
        trends: { confidence: 0.5 },
        recommendations: [],
        dataQuality: 0.5,
        error: error.message
      };
    }
  }

  /**
   * Validate market size data
   * @param {Object} sizeData - Market size information
   * @returns {Object} Size validation results
   */
  validateMarketSize(sizeData) {
    if (!sizeData) {
      return {
        confidence: 0.3,
        issues: ['Missing market size data'],
        evidence: [],
        adjustments: []
      };
    }

    const validation = {
      confidence: 0.5,
      issues: [],
      evidence: [],
      adjustments: []
    };

    // Validate TAM/SAM/SOM hierarchy
    if (sizeData.tam && sizeData.sam && sizeData.som) {
      if (this.validateMarketHierarchy(sizeData.tam, sizeData.sam, sizeData.som)) {
        validation.confidence += 0.2;
        validation.evidence.push({
          type: 'hierarchy_validation',
          description: 'TAM/SAM/SOM hierarchy is logical',
          strength: 0.8
        });
      } else {
        validation.issues.push('Invalid TAM/SAM/SOM hierarchy');
        validation.adjustments.push({
          type: 'hierarchy_fix',
          description: 'Adjust market size hierarchy to be consistent'
        });
      }
    } else {
      validation.issues.push('Incomplete market size breakdown');
    }

    // Validate market size sources
    if (sizeData.sources && sizeData.sources.length > 0) {
      const sourceQuality = this.assessSourceQuality(sizeData.sources);
      validation.confidence += sourceQuality * 0.2;
      validation.evidence.push({
        type: 'source_validation',
        description: `Market size backed by ${sizeData.sources.length} sources`,
        strength: sourceQuality
      });
    } else {
      validation.issues.push('No sources provided for market size data');
    }

    // Validate size reasonableness
    if (sizeData.tam) {
      const reasonableness = this.assessSizeReasonableness(sizeData.tam);
      validation.confidence += reasonableness * 0.1;
      if (reasonableness < 0.5) {
        validation.issues.push('Market size appears unrealistic');
      }
    }

    return validation;
  }

  /**
   * Validate growth projections
   * @param {Object} growthData - Growth projection data
   * @returns {Object} Growth validation results
   */
  validateGrowthProjections(growthData) {
    if (!growthData) {
      return {
        confidence: 0.3,
        issues: ['Missing growth projection data'],
        evidence: [],
        adjustments: []
      };
    }

    const validation = {
      confidence: 0.5,
      issues: [],
      evidence: [],
      adjustments: []
    };

    // Validate growth rate reasonableness
    if (growthData.rate !== undefined) {
      const rateValidation = this.validateGrowthRate(growthData.rate);
      validation.confidence = (validation.confidence + rateValidation.confidence) / 2;
      validation.evidence.push(...rateValidation.evidence);
      validation.issues.push(...rateValidation.issues);
    }

    // Validate historical consistency
    if (growthData.historical && growthData.historical.length > 0) {
      const consistencyValidation = this.validateGrowthConsistency(growthData.historical, growthData.rate);
      validation.confidence = (validation.confidence + consistencyValidation.confidence) / 2;
      validation.evidence.push(...consistencyValidation.evidence);
    } else {
      validation.issues.push('No historical growth data for validation');
    }

    // Validate growth drivers
    if (growthData.drivers && growthData.drivers.length > 0) {
      validation.confidence += 0.1;
      validation.evidence.push({
        type: 'growth_drivers',
        description: `${growthData.drivers.length} growth drivers identified`,
        strength: 0.7
      });
    } else {
      validation.issues.push('No growth drivers specified');
    }

    return validation;
  }

  /**
   * Validate competition data
   * @param {Object} competitionData - Competition information
   * @returns {Object} Competition validation results
   */
  validateCompetitionData(competitionData) {
    if (!competitionData) {
      return {
        confidence: 0.3,
        issues: ['Missing competition data'],
        evidence: [],
        adjustments: []
      };
    }

    const validation = {
      confidence: 0.5,
      issues: [],
      evidence: [],
      adjustments: []
    };

    // Validate competitor list completeness
    if (competitionData.competitors && competitionData.competitors.length > 0) {
      const completeness = this.assessCompetitorCompleteness(competitionData.competitors);
      validation.confidence += completeness * 0.2;
      validation.evidence.push({
        type: 'competitor_analysis',
        description: `${competitionData.competitors.length} competitors analyzed`,
        strength: completeness
      });
    } else {
      validation.issues.push('No competitors identified');
    }

    // Validate market share data
    if (competitionData.marketShares) {
      const shareValidation = this.validateMarketShares(competitionData.marketShares);
      validation.confidence = (validation.confidence + shareValidation.confidence) / 2;
      validation.evidence.push(...shareValidation.evidence);
      validation.issues.push(...shareValidation.issues);
    }

    // Validate competitive intensity
    if (competitionData.intensity !== undefined) {
      if (competitionData.intensity >= 0 && competitionData.intensity <= 1) {
        validation.confidence += 0.1;
        validation.evidence.push({
          type: 'intensity_validation',
          description: 'Competitive intensity properly assessed',
          strength: 0.7
        });
      } else {
        validation.issues.push('Invalid competitive intensity value');
      }
    }

    return validation;
  }

  /**
   * Validate market trends
   * @param {Array} trendsData - Market trends data
   * @returns {Object} Trends validation results
   */
  validateTrends(trendsData) {
    if (!trendsData || !Array.isArray(trendsData)) {
      return {
        confidence: 0.4,
        issues: ['Missing or invalid trends data'],
        evidence: [],
        adjustments: []
      };
    }

    const validation = {
      confidence: 0.5,
      issues: [],
      evidence: [],
      adjustments: []
    };

    // Validate trend completeness
    if (trendsData.length > 0) {
      const trendQuality = this.assessTrendQuality(trendsData);
      validation.confidence += trendQuality * 0.3;
      validation.evidence.push({
        type: 'trend_analysis',
        description: `${trendsData.length} market trends identified`,
        strength: trendQuality
      });
    } else {
      validation.issues.push('No market trends identified');
    }

    // Validate trend impact assessment
    const trendsWithImpact = trendsData.filter(trend => trend.impact !== undefined);
    if (trendsWithImpact.length === trendsData.length) {
      validation.confidence += 0.1;
      validation.evidence.push({
        type: 'impact_assessment',
        description: 'All trends have impact assessments',
        strength: 0.8
      });
    } else {
      validation.issues.push('Some trends missing impact assessment');
    }

    // Validate trend timeframes
    const trendsWithTimeframes = trendsData.filter(trend => trend.timeframe !== undefined);
    if (trendsWithTimeframes.length === trendsData.length) {
      validation.confidence += 0.1;
      validation.evidence.push({
        type: 'timeframe_assessment',
        description: 'All trends have timeframe assessments',
        strength: 0.8
      });
    } else {
      validation.issues.push('Some trends missing timeframe assessment');
    }

    return validation;
  }

  /**
   * Validate TAM/SAM/SOM hierarchy
   * @param {number} tam - Total Addressable Market
   * @param {number} sam - Serviceable Addressable Market
   * @param {number} som - Serviceable Obtainable Market
   * @returns {boolean} Whether hierarchy is valid
   */
  validateMarketHierarchy(tam, sam, som) {
    return tam >= sam && sam >= som && tam > 0 && sam > 0 && som > 0;
  }

  /**
   * Assess quality of data sources
   * @param {Array} sources - List of data sources
   * @returns {number} Source quality score (0-1)
   */
  assessSourceQuality(sources) {
    if (!sources || sources.length === 0) return 0;

    let qualityScore = 0;
    const weights = {
      'primary_research': 1.0,
      'industry_report': 0.8,
      'government_data': 0.9,
      'academic_study': 0.7,
      'company_report': 0.6,
      'news_article': 0.4,
      'blog_post': 0.2
    };

    sources.forEach(source => {
      const weight = weights[source.type] || 0.5;
      qualityScore += weight;
    });

    return Math.min(1, qualityScore / sources.length);
  }

  /**
   * Assess if market size is reasonable
   * @param {number} marketSize - Market size value
   * @returns {number} Reasonableness score (0-1)
   */
  assessSizeReasonableness(marketSize) {
    // Simplified reasonableness check
    if (marketSize <= 0) return 0;
    if (marketSize > 1000000000000) return 0.2; // > $1T seems unrealistic for most markets
    if (marketSize < 1000000) return 0.4; // < $1M seems too small
    return 0.8; // Reasonable range
  }

  /**
   * Validate growth rate
   * @param {number} growthRate - Projected growth rate
   * @returns {Object} Growth rate validation
   */
  validateGrowthRate(growthRate) {
    const validation = {
      confidence: 0.5,
      evidence: [],
      issues: []
    };

    if (growthRate < -0.5) {
      validation.confidence = 0.2;
      validation.issues.push('Extremely negative growth rate');
    } else if (growthRate < 0) {
      validation.confidence = 0.4;
      validation.evidence.push({
        type: 'declining_market',
        description: 'Market decline scenario',
        strength: 0.6
      });
    } else if (growthRate <= 0.3) {
      validation.confidence = 0.8;
      validation.evidence.push({
        type: 'realistic_growth',
        description: 'Growth rate within realistic range',
        strength: 0.8
      });
    } else if (growthRate <= 0.5) {
      validation.confidence = 0.6;
      validation.evidence.push({
        type: 'high_growth',
        description: 'High but achievable growth rate',
        strength: 0.6
      });
    } else {
      validation.confidence = 0.3;
      validation.issues.push('Unrealistically high growth rate');
    }

    return validation;
  }

  /**
   * Validate growth consistency with historical data
   * @param {Array} historicalGrowth - Historical growth rates
   * @param {number} projectedGrowth - Projected growth rate
   * @returns {Object} Consistency validation
   */
  validateGrowthConsistency(historicalGrowth, projectedGrowth) {
    const validation = {
      confidence: 0.5,
      evidence: []
    };

    if (historicalGrowth.length === 0) {
      return validation;
    }

    const avgHistorical = historicalGrowth.reduce((sum, rate) => sum + rate, 0) / historicalGrowth.length;
    const deviation = Math.abs(projectedGrowth - avgHistorical);

    if (deviation <= 0.05) {
      validation.confidence = 0.9;
      validation.evidence.push({
        type: 'historical_consistency',
        description: 'Projected growth consistent with historical average',
        strength: 0.9
      });
    } else if (deviation <= 0.15) {
      validation.confidence = 0.7;
      validation.evidence.push({
        type: 'moderate_deviation',
        description: 'Projected growth moderately different from historical',
        strength: 0.7
      });
    } else {
      validation.confidence = 0.4;
      validation.evidence.push({
        type: 'significant_deviation',
        description: 'Projected growth significantly different from historical',
        strength: 0.4
      });
    }

    return validation;
  }

  /**
   * Assess competitor analysis completeness
   * @param {Array} competitors - List of competitors
   * @returns {number} Completeness score (0-1)
   */
  assessCompetitorCompleteness(competitors) {
    if (competitors.length === 0) return 0;

    let completenessScore = 0;
    const requiredFields = ['name', 'marketShare', 'strengths', 'weaknesses'];

    competitors.forEach(competitor => {
      const presentFields = requiredFields.filter(field => competitor[field] !== undefined).length;
      completenessScore += presentFields / requiredFields.length;
    });

    return completenessScore / competitors.length;
  }

  /**
   * Validate market share data
   * @param {Object} marketShares - Market share data
   * @returns {Object} Market share validation
   */
  validateMarketShares(marketShares) {
    const validation = {
      confidence: 0.5,
      evidence: [],
      issues: []
    };

    // Check if shares sum to reasonable total
    const totalShares = Object.values(marketShares).reduce((sum, share) => sum + (share || 0), 0);
    
    if (totalShares > 1.1) {
      validation.issues.push('Market shares sum to more than 100%');
      validation.confidence = 0.3;
    } else if (totalShares > 0.8) {
      validation.confidence = 0.8;
      validation.evidence.push({
        type: 'complete_coverage',
        description: 'Market shares account for most of the market',
        strength: 0.8
      });
    } else if (totalShares > 0.5) {
      validation.confidence = 0.6;
      validation.evidence.push({
        type: 'partial_coverage',
        description: 'Market shares account for significant portion of market',
        strength: 0.6
      });
    } else {
      validation.issues.push('Market shares account for less than 50% of market');
    }

    return validation;
  }

  /**
   * Assess trend quality
   * @param {Array} trends - Market trends
   * @returns {number} Trend quality score (0-1)
   */
  assessTrendQuality(trends) {
    if (trends.length === 0) return 0;

    let qualityScore = 0;
    const requiredFields = ['description', 'impact', 'timeframe', 'confidence'];

    trends.forEach(trend => {
      const presentFields = requiredFields.filter(field => trend[field] !== undefined).length;
      qualityScore += presentFields / requiredFields.length;
    });

    return qualityScore / trends.length;
  }

  /**
   * Assess overall data quality
   * @param {Object} marketData - All market data
   * @returns {number} Data quality score (0-1)
   */
  assessDataQuality(marketData) {
    let qualityScore = 0.5;
    let factors = 0;

    // Check data completeness
    const requiredSections = ['size', 'growth', 'competition', 'trends'];
    const presentSections = requiredSections.filter(section => marketData[section] !== undefined).length;
    qualityScore += (presentSections / requiredSections.length) * 0.3;
    factors++;

    // Check data freshness
    if (marketData.lastUpdated) {
      const dataAge = this.calculateDataAge(marketData.lastUpdated);
      if (dataAge <= 365) { // Within last year
        qualityScore += 0.2;
      } else if (dataAge <= 730) { // Within last 2 years
        qualityScore += 0.1;
      }
      factors++;
    }

    // Check source diversity
    if (marketData.sources && marketData.sources.length > 0) {
      const sourceTypes = [...new Set(marketData.sources.map(s => s.type))];
      qualityScore += Math.min(0.2, sourceTypes.length * 0.05);
      factors++;
    }

    return factors > 0 ? qualityScore / factors : 0.5;
  }

  /**
   * Calculate overall validation score
   * @param {Array} validations - Individual validation results
   * @returns {number} Overall validation score (0-1)
   */
  calculateOverallValidation(validations) {
    const confidenceScores = validations.map(v => v.confidence);
    return confidenceScores.reduce((sum, score) => sum + score, 0) / confidenceScores.length;
  }

  /**
   * Generate market validation recommendations
   * @param {Array} validations - All validation results
   * @returns {Array} List of recommendations
   */
  generateMarketRecommendations(validations) {
    const recommendations = [];

    validations.forEach((validation, index) => {
      const sections = ['market size', 'growth projections', 'competition', 'trends'];
      const section = sections[index];

      if (validation.confidence < this.config.dataQualityThreshold) {
        recommendations.push({
          type: 'data_quality',
          priority: validation.confidence < 0.4 ? 'high' : 'medium',
          message: `Low confidence in ${section} data`,
          action: 'Gather additional data sources and validate assumptions'
        });
      }

      if (validation.issues && validation.issues.length > 0) {
        recommendations.push({
          type: 'data_issues',
          priority: 'medium',
          message: `Issues identified in ${section}: ${validation.issues.join(', ')}`,
          action: 'Address identified data issues'
        });
      }
    });

    return recommendations;
  }

  /**
   * Calculate data age in days
   * @param {string} lastUpdated - Last update date
   * @returns {number} Age in days
   */
  calculateDataAge(lastUpdated) {
    const now = new Date();
    const updateDate = new Date(lastUpdated);
    const diffTime = Math.abs(now - updateDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}
