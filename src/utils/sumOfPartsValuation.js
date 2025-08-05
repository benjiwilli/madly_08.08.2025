/**
 * Sum-of-Parts Valuation Framework
 * Comprehensive segment-level analysis with industry multiples
 * Professional-grade SOTP valuation for complex businesses
 */

/**
 * Sum-of-Parts Valuation Engine
 */
export class SumOfPartsValuationEngine {
  constructor() {
    // Industry-specific valuation multiples
    this.industryMultiples = {
      'Technology - Software': {
        'EV/Revenue': { low: 4.0, median: 8.0, high: 15.0 },
        'EV/EBITDA': { low: 15.0, median: 25.0, high: 40.0 },
        'P/E': { low: 20.0, median: 30.0, high: 50.0 }
      },
      'Technology - Hardware': {
        'EV/Revenue': { low: 1.5, median: 3.0, high: 6.0 },
        'EV/EBITDA': { low: 8.0, median: 15.0, high: 25.0 },
        'P/E': { low: 12.0, median: 18.0, high: 30.0 }
      },
      'Healthcare - Pharmaceutical': {
        'EV/Revenue': { low: 3.0, median: 6.0, high: 12.0 },
        'EV/EBITDA': { low: 12.0, median: 18.0, high: 30.0 },
        'P/E': { low: 15.0, median: 22.0, high: 35.0 }
      },
      'Healthcare - Services': {
        'EV/Revenue': { low: 1.0, median: 2.5, high: 5.0 },
        'EV/EBITDA': { low: 8.0, median: 14.0, high: 22.0 },
        'P/E': { low: 12.0, median: 18.0, high: 28.0 }
      },
      'Financial Services': {
        'EV/Revenue': { low: 2.0, median: 4.0, high: 8.0 },
        'EV/EBITDA': { low: 10.0, median: 16.0, high: 25.0 },
        'P/E': { low: 8.0, median: 12.0, high: 18.0 }
      },
      'Manufacturing - Industrial': {
        'EV/Revenue': { low: 0.8, median: 1.5, high: 3.0 },
        'EV/EBITDA': { low: 6.0, median: 10.0, high: 16.0 },
        'P/E': { low: 10.0, median: 15.0, high: 22.0 }
      },
      'Retail - Consumer': {
        'EV/Revenue': { low: 0.5, median: 1.2, high: 2.5 },
        'EV/EBITDA': { low: 5.0, median: 9.0, high: 15.0 },
        'P/E': { low: 8.0, median: 14.0, high: 22.0 }
      },
      'Energy - Oil & Gas': {
        'EV/Revenue': { low: 0.8, median: 1.8, high: 4.0 },
        'EV/EBITDA': { low: 4.0, median: 7.0, high: 12.0 },
        'P/E': { low: 6.0, median: 12.0, high: 20.0 }
      },
      'Real Estate': {
        'EV/Revenue': { low: 3.0, median: 6.0, high: 12.0 },
        'EV/EBITDA': { low: 8.0, median: 15.0, high: 25.0 },
        'P/E': { low: 10.0, median: 18.0, high: 30.0 }
      },
      'Utilities': {
        'EV/Revenue': { low: 1.5, median: 3.0, high: 5.0 },
        'EV/EBITDA': { low: 6.0, median: 10.0, high: 16.0 },
        'P/E': { low: 12.0, median: 16.0, high: 22.0 }
      }
    };

    // Growth and profitability adjustments
    this.adjustmentFactors = {
      growth: {
        'high': 1.3,      // >20% growth
        'medium': 1.1,    // 10-20% growth
        'low': 0.9,       // <10% growth
        'negative': 0.7   // negative growth
      },
      profitability: {
        'high': 1.2,      // >25% EBITDA margin
        'medium': 1.0,    // 15-25% EBITDA margin
        'low': 0.85,      // 5-15% EBITDA margin
        'poor': 0.7       // <5% EBITDA margin
      },
      marketPosition: {
        'leader': 1.15,
        'challenger': 1.0,
        'follower': 0.9
      }
    };
  }

  /**
   * Perform comprehensive sum-of-parts valuation
   * @param {Object} companyData - Complete company data
   * @returns {Object} SOTP valuation results
   */
  performSOTPValuation(companyData) {
    const {
      segments = [],
      corporateLevel = {},
      nonOperatingAssets = [],
      consolidatedDebt = 0,
      sharesOutstanding = 1000000
    } = companyData;

    // Value each business segment
    const segmentValuations = segments.map(segment => 
      this.valueSegment(segment)
    );

    // Value non-operating assets
    const nonOpAssetValuations = nonOperatingAssets.map(asset => 
      this.valueNonOperatingAsset(asset)
    );

    // Calculate corporate level adjustments
    const corporateAdjustments = this.calculateCorporateAdjustments(corporateLevel);

    // Aggregate enterprise value
    const totalSegmentValue = segmentValuations.reduce((sum, segment) => 
      sum + segment.valuation.enterpriseValue, 0
    );

    const totalNonOpAssetValue = nonOpAssetValuations.reduce((sum, asset) => 
      sum + asset.value, 0
    );

    const enterpriseValue = totalSegmentValue + totalNonOpAssetValue + corporateAdjustments.totalAdjustment;

    // Calculate equity value
    const equityValue = enterpriseValue - consolidatedDebt;
    const equityValuePerShare = equityValue / sharesOutstanding;

    // Perform sensitivity analysis
    const sensitivityAnalysis = this.performSOTPSensitivity(segmentValuations, nonOpAssetValuations, corporateAdjustments, consolidatedDebt, sharesOutstanding);

    // Generate insights and recommendations
    const insights = this.generateSOTPInsights(segmentValuations, totalSegmentValue);

    return {
      summary: {
        enterpriseValue,
        equityValue,
        equityValuePerShare,
        segmentCount: segments.length,
        totalSegmentValue,
        totalNonOpAssetValue,
        corporateAdjustments: corporateAdjustments.totalAdjustment
      },
      segmentValuations,
      nonOpAssetValuations,
      corporateAdjustments,
      sensitivityAnalysis,
      insights,
      methodology: this.generateMethodologyNotes(),
      breakdown: {
        bySegment: segmentValuations.map(seg => ({
          name: seg.segmentName,
          value: seg.valuation.enterpriseValue,
          percentage: (seg.valuation.enterpriseValue / totalSegmentValue) * 100
        })),
        byAssetType: {
          operatingSegments: totalSegmentValue,
          nonOperatingAssets: totalNonOpAssetValue,
          corporateAdjustments: corporateAdjustments.totalAdjustment
        }
      }
    };
  }

  /**
   * Value individual business segment
   * @param {Object} segment - Segment data
   * @returns {Object} Segment valuation
   */
  valueSegment(segment) {
    const {
      name,
      industry,
      revenue = 0,
      ebitda = 0,
      ebit = 0,
      netIncome = 0,
      assets = 0,
      revenueGrowth = 0,
      ebitdaMargin = 0,
      marketPosition = 'challenger',
      competitiveAdvantages = [],
      risks = []
    } = segment;

    // Get base industry multiples
    const baseMultiples = this.industryMultiples[industry] || this.industryMultiples['Manufacturing - Industrial'];

    // Calculate adjustment factors
    const growthAdjustment = this.calculateGrowthAdjustment(revenueGrowth);
    const profitabilityAdjustment = this.calculateProfitabilityAdjustment(ebitdaMargin);
    const positionAdjustment = this.adjustmentFactors.marketPosition[marketPosition] || 1.0;
    const qualitativeAdjustment = this.calculateQualitativeAdjustment(competitiveAdvantages, risks);

    const totalAdjustment = growthAdjustment * profitabilityAdjustment * positionAdjustment * qualitativeAdjustment;

    // Calculate adjusted multiples
    const adjustedMultiples = {
      'EV/Revenue': {
        low: baseMultiples['EV/Revenue'].low * totalAdjustment,
        median: baseMultiples['EV/Revenue'].median * totalAdjustment,
        high: baseMultiples['EV/Revenue'].high * totalAdjustment
      },
      'EV/EBITDA': {
        low: baseMultiples['EV/EBITDA'].low * totalAdjustment,
        median: baseMultiples['EV/EBITDA'].median * totalAdjustment,
        high: baseMultiples['EV/EBITDA'].high * totalAdjustment
      }
    };

    // Calculate valuations using multiple methods
    const revenueValuation = {
      low: revenue * adjustedMultiples['EV/Revenue'].low,
      median: revenue * adjustedMultiples['EV/Revenue'].median,
      high: revenue * adjustedMultiples['EV/Revenue'].high
    };

    const ebitdaValuation = ebitda > 0 ? {
      low: ebitda * adjustedMultiples['EV/EBITDA'].low,
      median: ebitda * adjustedMultiples['EV/EBITDA'].median,
      high: ebitda * adjustedMultiples['EV/EBITDA'].high
    } : { low: 0, median: 0, high: 0 };

    // Weight the valuation methods
    const weightedValuation = this.calculateWeightedValuation(revenueValuation, ebitdaValuation, ebitda > 0);

    // Perform segment-specific DCF if detailed projections available
    const dcfValuation = segment.projections ? this.calculateSegmentDCF(segment) : null;

    return {
      segmentName: name,
      industry,
      financialMetrics: {
        revenue,
        ebitda,
        ebitdaMargin,
        revenueGrowth,
        assets
      },
      valuation: {
        enterpriseValue: weightedValuation.median,
        valuationRange: {
          low: weightedValuation.low,
          high: weightedValuation.high
        },
        methodologyBreakdown: {
          revenueMultiple: revenueValuation,
          ebitdaMultiple: ebitdaValuation,
          dcfValuation: dcfValuation
        }
      },
      multiples: {
        base: baseMultiples,
        adjusted: adjustedMultiples,
        totalAdjustment
      },
      adjustmentFactors: {
        growth: growthAdjustment,
        profitability: profitabilityAdjustment,
        marketPosition: positionAdjustment,
        qualitative: qualitativeAdjustment
      },
      keyDrivers: this.identifyKeyDrivers(segment),
      riskFactors: this.assessSegmentRisks(segment)
    };
  }

  /**
   * Value non-operating assets
   * @param {Object} asset - Non-operating asset data
   * @returns {Object} Asset valuation
   */
  valueNonOperatingAsset(asset) {
    const {
      type,
      description,
      bookValue = 0,
      marketValue = null,
      income = 0,
      expenses = 0,
      lastAppraisal = null,
      location = null
    } = asset;

    let estimatedValue = bookValue;
    let valuationMethod = 'Book Value';
    let confidence = 'Medium';

    switch (type) {
      case 'Real Estate':
        if (marketValue) {
          estimatedValue = marketValue;
          valuationMethod = 'Market Value';
          confidence = 'High';
        } else if (lastAppraisal) {
          estimatedValue = lastAppraisal.value;
          valuationMethod = 'Appraisal Value';
          confidence = 'High';
        } else {
          // Estimate based on income approach
          const netIncome = income - expenses;
          if (netIncome > 0) {
            estimatedValue = netIncome / 0.08; // 8% cap rate assumption
            valuationMethod = 'Income Approach (8% cap rate)';
            confidence = 'Medium';
          }
        }
        break;

      case 'Investment Securities':
        if (marketValue) {
          estimatedValue = marketValue;
          valuationMethod = 'Market Value';
          confidence = 'High';
        } else {
          // Apply discount for illiquid securities
          estimatedValue = bookValue * 0.85;
          valuationMethod = 'Discounted Book Value';
          confidence = 'Low';
        }
        break;

      case 'Joint Venture':
        const netCashFlow = income - expenses;
        if (netCashFlow > 0) {
          estimatedValue = netCashFlow * 8; // 8x cash flow multiple
          valuationMethod = 'Cash Flow Multiple';
          confidence = 'Medium';
        }
        break;

      case 'Intellectual Property':
        if (income > 0) {
          estimatedValue = income * 5; // 5x income multiple for IP
          valuationMethod = 'Income Multiple';
          confidence = 'Low';
        }
        break;

      default:
        estimatedValue = bookValue;
        valuationMethod = 'Book Value';
        confidence = 'Medium';
    }

    return {
      type,
      description,
      value: estimatedValue,
      bookValue,
      valuationMethod,
      confidence,
      uplift: estimatedValue - bookValue,
      upliftPercentage: bookValue > 0 ? ((estimatedValue - bookValue) / bookValue) * 100 : 0
    };
  }

  /**
   * Calculate corporate level adjustments
   * @param {Object} corporateData - Corporate level data
   * @returns {Object} Corporate adjustments
   */
  calculateCorporateAdjustments(corporateData) {
    const {
      corporateCosts = 0,
      sharedServices = 0,
      hedgingGainLoss = 0,
      taxBenefits = 0,
      strandedCosts = 0,
      synergies = 0
    } = corporateData;

    // Capitalize recurring costs at 10x multiple
    const corporateCostAdjustment = -corporateCosts * 10;
    const sharedServicesAdjustment = -sharedServices * 8;
    const strandedCostAdjustment = -strandedCosts * 12;

    // Value synergies at 8x multiple (discounted for execution risk)
    const synergyAdjustment = synergies * 8 * 0.7; // 30% discount for execution risk

    const totalAdjustment = corporateCostAdjustment + 
                           sharedServicesAdjustment + 
                           strandedCostAdjustment + 
                           synergyAdjustment + 
                           hedgingGainLoss + 
                           taxBenefits;

    return {
      totalAdjustment,
      breakdown: {
        corporateCosts: corporateCostAdjustment,
        sharedServices: sharedServicesAdjustment,
        strandedCosts: strandedCostAdjustment,
        synergies: synergyAdjustment,
        hedgingGainLoss,
        taxBenefits
      },
      methodology: {
        corporateCostMultiple: 10,
        sharedServicesMultiple: 8,
        strandedCostMultiple: 12,
        synergyMultiple: 8,
        synergyDiscount: 0.3
      }
    };
  }

  /**
   * Perform SOTP sensitivity analysis
   * @param {Array} segmentValuations - Segment valuations
   * @param {Array} nonOpAssetValuations - Non-op asset valuations
   * @param {Object} corporateAdjustments - Corporate adjustments
   * @param {number} debt - Consolidated debt
   * @param {number} shares - Shares outstanding
   * @returns {Object} Sensitivity analysis
   */
  performSOTPSensitivity(segmentValuations, nonOpAssetValuations, corporateAdjustments, debt, shares) {
    const baseEV = segmentValuations.reduce((sum, seg) => sum + seg.valuation.enterpriseValue, 0) +
                  nonOpAssetValuations.reduce((sum, asset) => sum + asset.value, 0) +
                  corporateAdjustments.totalAdjustment;

    const baseEquityValue = (baseEV - debt) / shares;

    // Multiple sensitivity scenarios
    const scenarios = [
      { name: 'Bear Case', multipleAdjustment: 0.8, description: '20% multiple compression' },
      { name: 'Base Case', multipleAdjustment: 1.0, description: 'Current multiples' },
      { name: 'Bull Case', multipleAdjustment: 1.2, description: '20% multiple expansion' }
    ];

    const sensitivityResults = scenarios.map(scenario => {
      const adjustedEV = (segmentValuations.reduce((sum, seg) => sum + seg.valuation.enterpriseValue, 0) * scenario.multipleAdjustment) +
                        nonOpAssetValuations.reduce((sum, asset) => sum + asset.value, 0) +
                        corporateAdjustments.totalAdjustment;

      const adjustedEquityValue = (adjustedEV - debt) / shares;

      return {
        scenario: scenario.name,
        description: scenario.description,
        enterpriseValue: adjustedEV,
        equityValuePerShare: adjustedEquityValue,
        changeFromBase: ((adjustedEquityValue - baseEquityValue) / baseEquityValue) * 100
      };
    });

    return {
      baseCase: {
        enterpriseValue: baseEV,
        equityValuePerShare: baseEquityValue
      },
      scenarios: sensitivityResults,
      keyVariables: [
        'Industry multiples',
        'Growth assumptions',
        'Profitability trends',
        'Non-operating asset values'
      ]
    };
  }

  /**
   * Helper methods
   */
  calculateGrowthAdjustment(growth) {
    if (growth > 0.20) return this.adjustmentFactors.growth.high;
    if (growth > 0.10) return this.adjustmentFactors.growth.medium;
    if (growth > 0) return this.adjustmentFactors.growth.low;
    return this.adjustmentFactors.growth.negative;
  }

  calculateProfitabilityAdjustment(ebitdaMargin) {
    if (ebitdaMargin > 0.25) return this.adjustmentFactors.profitability.high;
    if (ebitdaMargin > 0.15) return this.adjustmentFactors.profitability.medium;
    if (ebitdaMargin > 0.05) return this.adjustmentFactors.profitability.low;
    return this.adjustmentFactors.profitability.poor;
  }

  calculateQualitativeAdjustment(advantages, risks) {
    let adjustment = 1.0;
    
    // Positive adjustments for competitive advantages
    advantages.forEach(advantage => {
      switch (advantage.type) {
        case 'market_leadership':
          adjustment *= 1.1;
          break;
        case 'proprietary_technology':
          adjustment *= 1.08;
          break;
        case 'regulatory_moat':
          adjustment *= 1.06;
          break;
        case 'brand_strength':
          adjustment *= 1.05;
          break;
      }
    });

    // Negative adjustments for risks
    risks.forEach(risk => {
      switch (risk.severity) {
        case 'high':
          adjustment *= 0.9;
          break;
        case 'medium':
          adjustment *= 0.95;
          break;
        case 'low':
          adjustment *= 0.98;
          break;
      }
    });

    return Math.max(adjustment, 0.7); // Floor at 70%
  }

  calculateWeightedValuation(revenueVal, ebitdaVal, hasEbitda) {
    if (!hasEbitda) {
      return revenueVal;
    }

    // Weight EBITDA multiple more heavily for profitable segments
    const revenueWeight = 0.3;
    const ebitdaWeight = 0.7;

    return {
      low: (revenueVal.low * revenueWeight) + (ebitdaVal.low * ebitdaWeight),
      median: (revenueVal.median * revenueWeight) + (ebitdaVal.median * ebitdaWeight),
      high: (revenueVal.high * revenueWeight) + (ebitdaVal.high * ebitdaWeight)
    };
  }

  calculateSegmentDCF(segment) {
    // Simplified segment DCF - would be expanded with full projections
    const { projections } = segment;
    if (!projections || projections.length === 0) return null;

    const terminalValue = projections[projections.length - 1].fcf * 10; // 10x terminal multiple
    const totalValue = projections.reduce((sum, proj) => sum + proj.fcf, 0) + terminalValue;

    return {
      enterpriseValue: totalValue,
      methodology: 'Simplified segment DCF',
      terminalValue,
      terminalMultiple: 10
    };
  }

  identifyKeyDrivers(segment) {
    const drivers = [];
    
    if (segment.revenueGrowth > 0.15) {
      drivers.push('High revenue growth momentum');
    }
    
    if (segment.ebitdaMargin > 0.20) {
      drivers.push('Strong profitability profile');
    }
    
    if (segment.marketPosition === 'leader') {
      drivers.push('Market leadership position');
    }

    return drivers;
  }

  assessSegmentRisks(segment) {
    const risks = [];
    
    if (segment.revenueGrowth < 0) {
      risks.push('Declining revenue trend');
    }
    
    if (segment.ebitdaMargin < 0.10) {
      risks.push('Low profitability margins');
    }
    
    if (segment.competitiveAdvantages?.length === 0) {
      risks.push('Limited competitive differentiation');
    }

    return risks;
  }

  generateSOTPInsights(segmentValuations, totalValue) {
    const insights = [];
    
    // Value concentration analysis
    const largestSegment = segmentValuations.reduce((max, seg) => 
      seg.valuation.enterpriseValue > max.valuation.enterpriseValue ? seg : max
    );
    
    const concentration = (largestSegment.valuation.enterpriseValue / totalValue) * 100;
    
    if (concentration > 60) {
      insights.push({
        type: 'concentration_risk',
        message: `High value concentration in ${largestSegment.segmentName} (${concentration.toFixed(1)}%)`,
        impact: 'Consider diversification strategies'
      });
    }

    // Growth segment identification
    const growthSegments = segmentValuations.filter(seg => 
      seg.financialMetrics.revenueGrowth > 0.15
    );
    
    if (growthSegments.length > 0) {
      insights.push({
        type: 'growth_opportunity',
        message: `${growthSegments.length} segment(s) showing strong growth`,
        impact: 'Focus investment on high-growth areas'
      });
    }

    return insights;
  }

  generateMethodologyNotes() {
    return {
      approach: 'Sum-of-Parts Valuation',
      methodology: [
        'Industry-specific multiple analysis for each segment',
        'Qualitative adjustments for competitive position and growth',
        'Separate valuation of non-operating assets',
        'Corporate-level cost and synergy adjustments',
        'Sensitivity analysis across multiple scenarios'
      ],
      keyAssumptions: [
        'Industry multiples based on current market conditions',
        'Growth and profitability adjustments applied to base multiples',
        'Corporate costs capitalized at 8-12x multiple',
        'Synergies discounted 30% for execution risk'
      ]
    };
  }
}

export default SumOfPartsValuationEngine;