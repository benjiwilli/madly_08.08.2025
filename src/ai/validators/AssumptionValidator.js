/**
 * Assumption Validator
 * Validates investment assumptions and hypotheses
 */

export class AssumptionValidator {
  constructor(config = {}) {
    this.config = {
      confidenceThreshold: 0.7,
      enableHistoricalValidation: true,
      ...config
    };
  }

  /**
   * Validate investment assumptions
   * @param {Object} assumptions - Assumptions to validate
   * @returns {Promise<Object>} Validation results
   */
  async validate(assumptions) {
    try {
      const validationResults = {};
      
      for (const [key, assumption] of Object.entries(assumptions)) {
        validationResults[key] = await this.validateSingleAssumption(assumption);
      }

      return {
        overall: this.calculateOverallConfidence(validationResults),
        individual: validationResults,
        recommendations: this.generateValidationRecommendations(validationResults),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Assumption validation failed:', error);
      return {
        overall: 0.5,
        individual: {},
        recommendations: [],
        error: error.message
      };
    }
  }

  /**
   * Validate a single assumption
   * @param {Object} assumption - Individual assumption
   * @returns {Promise<Object>} Validation result
   */
  async validateSingleAssumption(assumption) {
    const validation = {
      type: assumption.type || 'general',
      confidence: 0.5,
      evidence: [],
      risks: [],
      adjustments: []
    };

    // Validate based on assumption type
    switch (assumption.type) {
      case 'financial':
        return this.validateFinancialAssumption(assumption);
      case 'market':
        return this.validateMarketAssumption(assumption);
      case 'operational':
        return this.validateOperationalAssumption(assumption);
      case 'strategic':
        return this.validateStrategicAssumption(assumption);
      default:
        return this.validateGenericAssumption(assumption);
    }
  }

  /**
   * Validate financial assumptions
   * @param {Object} assumption - Financial assumption
   * @returns {Object} Validation result
   */
  validateFinancialAssumption(assumption) {
    const validation = {
      type: 'financial',
      confidence: 0.5,
      evidence: [],
      risks: [],
      adjustments: []
    };

    // Revenue growth assumptions
    if (assumption.revenueGrowth) {
      const growthValidation = this.validateGrowthRate(assumption.revenueGrowth);
      validation.confidence = growthValidation.confidence;
      validation.evidence.push(...growthValidation.evidence);
      validation.risks.push(...growthValidation.risks);
    }

    // Margin assumptions
    if (assumption.margins) {
      const marginValidation = this.validateMargins(assumption.margins);
      validation.confidence = (validation.confidence + marginValidation.confidence) / 2;
      validation.evidence.push(...marginValidation.evidence);
    }

    // Valuation multiples
    if (assumption.valuationMultiple) {
      const multipleValidation = this.validateValuationMultiple(assumption.valuationMultiple);
      validation.confidence = (validation.confidence + multipleValidation.confidence) / 2;
      validation.evidence.push(...multipleValidation.evidence);
    }

    return validation;
  }

  /**
   * Validate market assumptions
   * @param {Object} assumption - Market assumption
   * @returns {Object} Validation result
   */
  validateMarketAssumption(assumption) {
    const validation = {
      type: 'market',
      confidence: 0.5,
      evidence: [],
      risks: [],
      adjustments: []
    };

    // Market size assumptions
    if (assumption.marketSize) {
      const sizeValidation = this.validateMarketSize(assumption.marketSize);
      validation.confidence = sizeValidation.confidence;
      validation.evidence.push(...sizeValidation.evidence);
    }

    // Market share assumptions
    if (assumption.marketShare) {
      const shareValidation = this.validateMarketShare(assumption.marketShare);
      validation.confidence = (validation.confidence + shareValidation.confidence) / 2;
      validation.evidence.push(...shareValidation.evidence);
      validation.risks.push(...shareValidation.risks);
    }

    // Competitive positioning
    if (assumption.competitivePosition) {
      const positionValidation = this.validateCompetitivePosition(assumption.competitivePosition);
      validation.confidence = (validation.confidence + positionValidation.confidence) / 2;
      validation.evidence.push(...positionValidation.evidence);
    }

    return validation;
  }

  /**
   * Validate operational assumptions
   * @param {Object} assumption - Operational assumption
   * @returns {Object} Validation result
   */
  validateOperationalAssumption(assumption) {
    const validation = {
      type: 'operational',
      confidence: 0.5,
      evidence: [],
      risks: [],
      adjustments: []
    };

    // Scalability assumptions
    if (assumption.scalability) {
      const scalabilityValidation = this.validateScalability(assumption.scalability);
      validation.confidence = scalabilityValidation.confidence;
      validation.evidence.push(...scalabilityValidation.evidence);
      validation.risks.push(...scalabilityValidation.risks);
    }

    // Efficiency assumptions
    if (assumption.efficiency) {
      const efficiencyValidation = this.validateEfficiency(assumption.efficiency);
      validation.confidence = (validation.confidence + efficiencyValidation.confidence) / 2;
      validation.evidence.push(...efficiencyValidation.evidence);
    }

    return validation;
  }

  /**
   * Validate strategic assumptions
   * @param {Object} assumption - Strategic assumption
   * @returns {Object} Validation result
   */
  validateStrategicAssumption(assumption) {
    const validation = {
      type: 'strategic',
      confidence: 0.5,
      evidence: [],
      risks: [],
      adjustments: []
    };

    // Strategic positioning
    if (assumption.strategicPosition) {
      validation.confidence = this.assessStrategicPositioning(assumption.strategicPosition);
      validation.evidence.push({
        type: 'strategic_analysis',
        description: 'Strategic positioning assessment completed',
        strength: validation.confidence
      });
    }

    // Synergy assumptions
    if (assumption.synergies) {
      const synergyValidation = this.validateSynergies(assumption.synergies);
      validation.confidence = (validation.confidence + synergyValidation.confidence) / 2;
      validation.evidence.push(...synergyValidation.evidence);
      validation.risks.push(...synergyValidation.risks);
    }

    return validation;
  }

  /**
   * Validate generic assumptions
   * @param {Object} assumption - Generic assumption
   * @returns {Object} Validation result
   */
  validateGenericAssumption(assumption) {
    return {
      type: 'generic',
      confidence: assumption.confidence || 0.5,
      evidence: [
        {
          type: 'user_provided',
          description: 'Assumption provided without specific validation',
          strength: assumption.confidence || 0.5
        }
      ],
      risks: [
        {
          type: 'validation',
          description: 'Limited validation available for this assumption type',
          severity: 'medium'
        }
      ],
      adjustments: []
    };
  }

  /**
   * Validate growth rate assumptions
   * @param {number} growthRate - Projected growth rate
   * @returns {Object} Growth validation
   */
  validateGrowthRate(growthRate) {
    const validation = {
      confidence: 0.5,
      evidence: [],
      risks: []
    };

    // Industry benchmarks (simplified)
    const industryAverage = 0.15; // 15% average growth
    const industryRange = { min: 0.05, max: 0.30 };

    if (growthRate >= industryRange.min && growthRate <= industryRange.max) {
      validation.confidence = 0.7;
      validation.evidence.push({
        type: 'industry_benchmark',
        description: 'Growth rate within industry range',
        strength: 0.7
      });
    } else if (growthRate > industryRange.max) {
      validation.confidence = 0.4;
      validation.risks.push({
        type: 'optimistic_growth',
        description: 'Growth rate significantly above industry average',
        severity: 'medium'
      });
    } else {
      validation.confidence = 0.6;
      validation.evidence.push({
        type: 'conservative_growth',
        description: 'Conservative growth projection',
        strength: 0.6
      });
    }

    return validation;
  }

  /**
   * Validate margin assumptions
   * @param {Object} margins - Margin projections
   * @returns {Object} Margin validation
   */
  validateMargins(margins) {
    const validation = {
      confidence: 0.5,
      evidence: []
    };

    // Gross margin validation
    if (margins.gross) {
      if (margins.gross >= 0.2 && margins.gross <= 0.8) {
        validation.confidence = 0.7;
        validation.evidence.push({
          type: 'realistic_margins',
          description: 'Gross margins within realistic range',
          strength: 0.7
        });
      }
    }

    // Operating margin validation
    if (margins.operating) {
      if (margins.operating >= 0.05 && margins.operating <= 0.3) {
        validation.confidence = (validation.confidence + 0.7) / 2;
        validation.evidence.push({
          type: 'operating_efficiency',
          description: 'Operating margins achievable',
          strength: 0.7
        });
      }
    }

    return validation;
  }

  /**
   * Validate valuation multiple assumptions
   * @param {Object} multiple - Valuation multiple
   * @returns {Object} Multiple validation
   */
  validateValuationMultiple(multiple) {
    const validation = {
      confidence: 0.5,
      evidence: []
    };

    // Industry multiple ranges (simplified)
    const industryMultiples = {
      'P/E': { min: 10, max: 30 },
      'EV/Revenue': { min: 1, max: 15 },
      'EV/EBITDA': { min: 5, max: 20 }
    };

    const multipleType = multiple.type;
    const multipleValue = multiple.value;

    if (industryMultiples[multipleType]) {
      const range = industryMultiples[multipleType];
      if (multipleValue >= range.min && multipleValue <= range.max) {
        validation.confidence = 0.8;
        validation.evidence.push({
          type: 'market_multiple',
          description: `${multipleType} within market range`,
          strength: 0.8
        });
      } else {
        validation.confidence = 0.4;
        validation.evidence.push({
          type: 'outlier_multiple',
          description: `${multipleType} outside typical range`,
          strength: 0.4
        });
      }
    }

    return validation;
  }

  /**
   * Validate market size assumptions
   * @param {Object} marketSize - Market size data
   * @returns {Object} Market size validation
   */
  validateMarketSize(marketSize) {
    const validation = {
      confidence: 0.5,
      evidence: []
    };

    // TAM/SAM/SOM relationship validation
    if (marketSize.tam && marketSize.sam && marketSize.som) {
      if (marketSize.sam <= marketSize.tam && marketSize.som <= marketSize.sam) {
        validation.confidence = 0.8;
        validation.evidence.push({
          type: 'market_hierarchy',
          description: 'TAM/SAM/SOM relationship is logical',
          strength: 0.8
        });
      } else {
        validation.confidence = 0.3;
        validation.evidence.push({
          type: 'market_inconsistency',
          description: 'Inconsistent market size relationships',
          strength: 0.3
        });
      }
    }

    return validation;
  }

  /**
   * Validate market share assumptions
   * @param {Object} marketShare - Market share projections
   * @returns {Object} Market share validation
   */
  validateMarketShare(marketShare) {
    const validation = {
      confidence: 0.5,
      evidence: [],
      risks: []
    };

    const projectedShare = marketShare.projected || 0;

    if (projectedShare <= 0.05) { // 5% or less
      validation.confidence = 0.8;
      validation.evidence.push({
        type: 'achievable_share',
        description: 'Market share target is achievable',
        strength: 0.8
      });
    } else if (projectedShare <= 0.15) { // 5-15%
      validation.confidence = 0.6;
      validation.evidence.push({
        type: 'moderate_share',
        description: 'Market share requires strong execution',
        strength: 0.6
      });
    } else { // >15%
      validation.confidence = 0.4;
      validation.risks.push({
        type: 'ambitious_share',
        description: 'High market share target requires exceptional execution',
        severity: 'medium'
      });
    }

    return validation;
  }

  /**
   * Calculate overall confidence across all assumptions
   * @param {Object} validationResults - All validation results
   * @returns {number} Overall confidence score
   */
  calculateOverallConfidence(validationResults) {
    const confidenceScores = Object.values(validationResults).map(result => result.confidence);
    
    if (confidenceScores.length === 0) return 0.5;
    
    return confidenceScores.reduce((sum, score) => sum + score, 0) / confidenceScores.length;
  }

  /**
   * Generate validation recommendations
   * @param {Object} validationResults - All validation results
   * @returns {Array} List of recommendations
   */
  generateValidationRecommendations(validationResults) {
    const recommendations = [];

    Object.entries(validationResults).forEach(([key, result]) => {
      if (result.confidence < this.config.confidenceThreshold) {
        recommendations.push({
          type: 'validation',
          priority: result.confidence < 0.4 ? 'high' : 'medium',
          message: `Low confidence in assumption: ${key}`,
          action: 'Gather additional supporting evidence or adjust assumption'
        });
      }

      // High-risk assumptions
      const highRisks = result.risks?.filter(risk => risk.severity === 'high') || [];
      if (highRisks.length > 0) {
        recommendations.push({
          type: 'risk',
          priority: 'high',
          message: `High-risk assumption identified: ${key}`,
          action: 'Develop risk mitigation strategies'
        });
      }
    });

    return recommendations;
  }

  // Additional validation methods (simplified implementations)

  validateCompetitivePosition(position) {
    return {
      confidence: position.strength || 0.5,
      evidence: [
        {
          type: 'competitive_analysis',
          description: 'Competitive position assessed',
          strength: position.strength || 0.5
        }
      ]
    };
  }

  validateScalability(scalability) {
    return {
      confidence: scalability.potential || 0.5,
      evidence: [
        {
          type: 'scalability_assessment',
          description: 'Scalability potential evaluated',
          strength: scalability.potential || 0.5
        }
      ],
      risks: scalability.constraints ? [
        {
          type: 'scalability_constraints',
          description: 'Scalability constraints identified',
          severity: 'medium'
        }
      ] : []
    };
  }

  validateEfficiency(efficiency) {
    return {
      confidence: efficiency.potential || 0.5,
      evidence: [
        {
          type: 'efficiency_analysis',
          description: 'Efficiency potential assessed',
          strength: efficiency.potential || 0.5
        }
      ]
    };
  }

  assessStrategicPositioning(position) {
    // Simplified strategic assessment
    const factors = [
      position.marketPosition || 0.5,
      position.competitiveAdvantage || 0.5,
      position.barriers || 0.5
    ];

    return factors.reduce((sum, factor) => sum + factor, 0) / factors.length;
  }

  validateSynergies(synergies) {
    const confidence = synergies.potential || 0.5;
    
    return {
      confidence,
      evidence: [
        {
          type: 'synergy_analysis',
          description: 'Synergy potential evaluated',
          strength: confidence
        }
      ],
      risks: confidence < 0.6 ? [
        {
          type: 'synergy_risk',
          description: 'Synergy realization may be challenging',
          severity: 'medium'
        }
      ] : []
    };
  }
}
