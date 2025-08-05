/**
 * Credit Analysis Framework
 * Comprehensive credit assessment with leverage ratios, coverage ratios, and liquidity metrics
 * Implements investment banking grade credit analysis capabilities
 */

/**
 * Credit Analysis Engine - Main class for comprehensive credit assessment
 */
export class CreditAnalysisEngine {
  constructor() {
    // Investment-grade thresholds based on rating agency standards
    this.ratingThresholds = {
      'AAA': { debtToEBITDA: 1.0, EBITDA_Coverage: 12.0, interestCoverage: 15.0 },
      'AA': { debtToEBITDA: 1.5, EBITDA_Coverage: 8.0, interestCoverage: 12.0 },
      'A': { debtToEBITDA: 2.0, EBITDA_Coverage: 6.0, interestCoverage: 8.0 },
      'BBB': { debtToEBITDA: 3.0, EBITDA_Coverage: 4.0, interestCoverage: 5.0 },
      'BB': { debtToEBITDA: 4.0, EBITDA_Coverage: 3.0, interestCoverage: 3.5 },
      'B': { debtToEBITDA: 5.0, EBITDA_Coverage: 2.0, interestCoverage: 2.5 },
      'CCC': { debtToEBITDA: 6.0, EBITDA_Coverage: 1.5, interestCoverage: 1.5 },
      'CC': { debtToEBITDA: 8.0, EBITDA_Coverage: 1.0, interestCoverage: 1.0 },
      'C': { debtToEBITDA: 10.0, EBITDA_Coverage: 0.5, interestCoverage: 0.5 }
    };

    // Industry-specific benchmarks
    this.industryBenchmarks = {
      'Technology': { avgDebtToEBITDA: 1.8, avgInterestCoverage: 8.5 },
      'Healthcare': { avgDebtToEBITDA: 2.2, avgInterestCoverage: 6.2 },
      'Manufacturing': { avgDebtToEBITDA: 2.8, avgInterestCoverage: 4.8 },
      'Retail': { avgDebtToEBITDA: 3.2, avgInterestCoverage: 4.1 },
      'Energy': { avgDebtToEBITDA: 3.5, avgInterestCoverage: 3.8 },
      'Real Estate': { avgDebtToEBITDA: 4.1, avgInterestCoverage: 3.2 },
      'Utilities': { avgDebtToEBITDA: 4.5, avgInterestCoverage: 3.5 }
    };
  }

  /**
   * Perform comprehensive credit analysis
   * @param {Object} financialData - Company financial data
   * @returns {Object} Complete credit analysis results
   */
  performCreditAnalysis(financialData) {
    const leverageRatios = this.calculateLeverageRatios(financialData);
    const coverageRatios = this.calculateCoverageRatios(financialData);
    const liquidityMetrics = this.calculateLiquidityMetrics(financialData);
    const profitabilityMetrics = this.calculateProfitabilityMetrics(financialData);
    const creditRating = this.calculateCreditRating(leverageRatios, coverageRatios);
    const defaultProbability = this.calculateDefaultProbability(leverageRatios, coverageRatios, profitabilityMetrics);
    const industryComparison = this.compareToIndustry(financialData, leverageRatios, coverageRatios);

    return {
      summary: {
        creditRating: creditRating.rating,
        ratingScore: creditRating.score,
        defaultProbability: defaultProbability.probability,
        riskCategory: this.categorizeRisk(creditRating.rating),
        overallAssessment: this.generateOverallAssessment(creditRating, defaultProbability)
      },
      leverageRatios,
      coverageRatios,
      liquidityMetrics,
      profitabilityMetrics,
      creditRating,
      defaultProbability,
      industryComparison,
      recommendations: this.generateRecommendations(leverageRatios, coverageRatios, liquidityMetrics, creditRating)
    };
  }

  /**
   * Calculate comprehensive leverage ratios
   * @param {Object} data - Financial data
   * @returns {Object} Leverage ratio calculations
   */
  calculateLeverageRatios(data) {
    const {
      totalDebt = 0,
      shortTermDebt = 0,
      longTermDebt = 0,
      ebitda = 0,
      ebit = 0,
      totalEquity = 0,
      totalAssets = 0,
      tangibleAssets = 0,
      netDebt = totalDebt - (data.cashAndEquivalents || 0)
    } = data;

    return {
      // Primary leverage metrics
      debtToEBITDA: {
        value: ebitda > 0 ? totalDebt / ebitda : null,
        interpretation: this.interpretRatio('debtToEBITDA', totalDebt / Math.max(ebitda, 1)),
        benchmark: 'Lower is better; <3.0x for investment grade'
      },
      netDebtToEBITDA: {
        value: ebitda > 0 ? netDebt / ebitda : null,
        interpretation: this.interpretRatio('netDebtToEBITDA', netDebt / Math.max(ebitda, 1)),
        benchmark: 'Accounts for cash position; preferred by rating agencies'
      },
      debtToEquity: {
        value: totalEquity > 0 ? totalDebt / totalEquity : null,
        interpretation: this.interpretRatio('debtToEquity', totalDebt / Math.max(totalEquity, 1)),
        benchmark: 'Capital structure indicator; <1.0x generally conservative'
      },
      debtToAssets: {
        value: totalAssets > 0 ? totalDebt / totalAssets : null,
        interpretation: this.interpretRatio('debtToAssets', totalDebt / Math.max(totalAssets, 1)),
        benchmark: 'Asset coverage ratio; <0.6 typically strong'
      },
      debtToTangibleEquity: {
        value: totalEquity > 0 && tangibleAssets > 0 ? totalDebt / (totalEquity - (totalAssets - tangibleAssets)) : null,
        interpretation: 'Excludes intangible assets from equity base',
        benchmark: 'More conservative equity measure'
      },
      // Debt maturity analysis
      shortTermToTotalDebt: {
        value: totalDebt > 0 ? shortTermDebt / totalDebt : 0,
        interpretation: shortTermDebt / Math.max(totalDebt, 1) > 0.3 ? 'High refinancing risk' : 'Acceptable maturity profile',
        benchmark: '<30% short-term debt preferred'
      }
    };
  }

  /**
   * Calculate comprehensive coverage ratios
   * @param {Object} data - Financial data
   * @returns {Object} Coverage ratio calculations
   */
  calculateCoverageRatios(data) {
    const {
      ebitda = 0,
      ebit = 0,
      interestExpense = 0,
      totalDebtService = 0,
      capitalExpenditures = 0,
      dividends = 0,
      freeCashFlow = 0,
      operatingCashFlow = 0
    } = data;

    return {
      // Interest coverage ratios
      ebitdaCoverage: {
        value: interestExpense > 0 ? ebitda / interestExpense : null,
        interpretation: this.interpretCoverage('ebitdaCoverage', ebitda / Math.max(interestExpense, 1)),
        benchmark: '>6.0x for strong credit quality'
      },
      ebitCoverage: {
        value: interestExpense > 0 ? ebit / interestExpense : null,
        interpretation: this.interpretCoverage('ebitCoverage', ebit / Math.max(interestExpense, 1)),
        benchmark: '>4.0x for investment grade'
      },
      // Debt service coverage
      debtServiceCoverage: {
        value: totalDebtService > 0 ? ebitda / totalDebtService : null,
        interpretation: this.interpretCoverage('debtServiceCoverage', ebitda / Math.max(totalDebtService, 1)),
        benchmark: '>1.25x minimum for debt compliance'
      },
      // Cash flow coverage
      freeCashFlowCoverage: {
        value: interestExpense > 0 ? freeCashFlow / interestExpense : null,
        interpretation: this.interpretCoverage('fcfCoverage', freeCashFlow / Math.max(interestExpense, 1)),
        benchmark: 'After capex coverage of interest'
      },
      // Fixed charge coverage
      fixedChargeCoverage: {
        value: (interestExpense + (data.leaseExpense || 0)) > 0 ? 
               (ebitda + (data.leaseExpense || 0)) / (interestExpense + (data.leaseExpense || 0)) : null,
        interpretation: 'Includes operating lease obligations',
        benchmark: '>2.0x for adequate coverage'
      }
    };
  }

  /**
   * Calculate liquidity metrics
   * @param {Object} data - Financial data
   * @returns {Object} Liquidity metric calculations
   */
  calculateLiquidityMetrics(data) {
    const {
      cashAndEquivalents = 0,
      currentAssets = 0,
      currentLiabilities = 0,
      inventory = 0,
      accountsReceivable = 0,
      shortTermDebt = 0,
      revolvingCredit = 0,
      totalRevolvingCapacity = 0,
      operatingCashFlow = 0,
      revenue = 0
    } = data;

    const quickAssets = currentAssets - inventory;
    const availableLiquidity = cashAndEquivalents + (totalRevolvingCapacity - revolvingCredit);

    return {
      // Traditional liquidity ratios
      currentRatio: {
        value: currentLiabilities > 0 ? currentAssets / currentLiabilities : null,
        interpretation: this.interpretLiquidity('currentRatio', currentAssets / Math.max(currentLiabilities, 1)),
        benchmark: '>1.2x for adequate short-term liquidity'
      },
      quickRatio: {
        value: currentLiabilities > 0 ? quickAssets / currentLiabilities : null,
        interpretation: this.interpretLiquidity('quickRatio', quickAssets / Math.max(currentLiabilities, 1)),
        benchmark: '>1.0x for strong liquidity position'
      },
      cashRatio: {
        value: currentLiabilities > 0 ? cashAndEquivalents / currentLiabilities : null,
        interpretation: this.interpretLiquidity('cashRatio', cashAndEquivalents / Math.max(currentLiabilities, 1)),
        benchmark: '>0.2x indicates strong cash position'
      },
      // Advanced liquidity metrics
      availableLiquidityRatio: {
        value: shortTermDebt > 0 ? availableLiquidity / shortTermDebt : null,
        interpretation: availableLiquidity / Math.max(shortTermDebt, 1) > 1.5 ? 'Strong liquidity cushion' : 'Monitor liquidity',
        benchmark: '>1.5x provides adequate liquidity buffer'
      },
      daysInCash: {
        value: operatingCashFlow > 0 ? (cashAndEquivalents / operatingCashFlow) * 365 : null,
        interpretation: 'Days of operations covered by cash',
        benchmark: '>90 days provides adequate runway'
      },
      revolvingCreditUtilization: {
        value: totalRevolvingCapacity > 0 ? revolvingCredit / totalRevolvingCapacity : 0,
        interpretation: revolvingCredit / Math.max(totalRevolvingCapacity, 1) > 0.5 ? 'High utilization' : 'Adequate availability',
        benchmark: '<50% utilization maintains financial flexibility'
      }
    };
  }

  /**
   * Calculate profitability metrics relevant to credit analysis
   * @param {Object} data - Financial data
   * @returns {Object} Profitability metrics
   */
  calculateProfitabilityMetrics(data) {
    const {
      revenue = 0,
      ebitda = 0,
      ebit = 0,
      netIncome = 0,
      totalAssets = 0,
      totalEquity = 0,
      operatingIncome = 0
    } = data;

    return {
      ebitdaMargin: {
        value: revenue > 0 ? ebitda / revenue : 0,
        interpretation: this.interpretProfitability('ebitdaMargin', ebitda / Math.max(revenue, 1)),
        benchmark: 'Higher margins indicate pricing power and efficiency'
      },
      ebitMargin: {
        value: revenue > 0 ? ebit / revenue : 0,
        interpretation: this.interpretProfitability('ebitMargin', ebit / Math.max(revenue, 1)),
        benchmark: 'Operating profitability after depreciation'
      },
      netMargin: {
        value: revenue > 0 ? netIncome / revenue : 0,
        interpretation: this.interpretProfitability('netMargin', netIncome / Math.max(revenue, 1)),
        benchmark: 'Bottom-line profitability measure'
      },
      returnOnAssets: {
        value: totalAssets > 0 ? netIncome / totalAssets : 0,
        interpretation: this.interpretProfitability('roa', netIncome / Math.max(totalAssets, 1)),
        benchmark: 'Asset utilization efficiency'
      },
      returnOnEquity: {
        value: totalEquity > 0 ? netIncome / totalEquity : 0,
        interpretation: this.interpretProfitability('roe', netIncome / Math.max(totalEquity, 1)),
        benchmark: 'Equity investor returns'
      }
    };
  }

  /**
   * Calculate credit rating based on key metrics
   * @param {Object} leverageRatios - Leverage calculations
   * @param {Object} coverageRatios - Coverage calculations
   * @returns {Object} Credit rating assessment
   */
  calculateCreditRating(leverageRatios, coverageRatios) {
    const debtToEBITDA = leverageRatios.debtToEBITDA.value || 10;
    const ebitdaCoverage = coverageRatios.ebitdaCoverage.value || 0;
    const ebitCoverage = coverageRatios.ebitCoverage.value || 0;

    let score = 0;
    let rating = 'NR';

    // Score based on debt to EBITDA (40% weight)
    if (debtToEBITDA <= 1.0) score += 40;
    else if (debtToEBITDA <= 1.5) score += 35;
    else if (debtToEBITDA <= 2.0) score += 30;
    else if (debtToEBITDA <= 3.0) score += 25;
    else if (debtToEBITDA <= 4.0) score += 20;
    else if (debtToEBITDA <= 5.0) score += 15;
    else if (debtToEBITDA <= 6.0) score += 10;
    else score += 5;

    // Score based on EBITDA coverage (35% weight)
    if (ebitdaCoverage >= 12.0) score += 35;
    else if (ebitdaCoverage >= 8.0) score += 30;
    else if (ebitdaCoverage >= 6.0) score += 25;
    else if (ebitdaCoverage >= 4.0) score += 20;
    else if (ebitdaCoverage >= 3.0) score += 15;
    else if (ebitdaCoverage >= 2.0) score += 10;
    else if (ebitdaCoverage >= 1.5) score += 5;
    else score += 0;

    // Score based on EBIT coverage (25% weight)
    if (ebitCoverage >= 15.0) score += 25;
    else if (ebitCoverage >= 12.0) score += 22;
    else if (ebitCoverage >= 8.0) score += 19;
    else if (ebitCoverage >= 5.0) score += 16;
    else if (ebitCoverage >= 3.5) score += 13;
    else if (ebitCoverage >= 2.5) score += 10;
    else if (ebitCoverage >= 1.5) score += 5;
    else score += 0;

    // Determine rating based on score
    if (score >= 95) rating = 'AAA';
    else if (score >= 85) rating = 'AA';
    else if (score >= 75) rating = 'A';
    else if (score >= 60) rating = 'BBB';
    else if (score >= 45) rating = 'BB';
    else if (score >= 30) rating = 'B';
    else if (score >= 20) rating = 'CCC';
    else if (score >= 10) rating = 'CC';
    else rating = 'C';

    return {
      rating,
      score,
      investmentGrade: ['AAA', 'AA', 'A', 'BBB'].includes(rating),
      ratingComponents: {
        leverageScore: score * 0.4,
        ebitdaCoverageScore: score * 0.35,
        ebitCoverageScore: score * 0.25
      },
      ratingJustification: this.generateRatingJustification(rating, debtToEBITDA, ebitdaCoverage)
    };
  }

  /**
   * Calculate default probability using credit metrics
   * @param {Object} leverageRatios - Leverage calculations
   * @param {Object} coverageRatios - Coverage calculations
   * @param {Object} profitabilityMetrics - Profitability calculations
   * @returns {Object} Default probability assessment
   */
  calculateDefaultProbability(leverageRatios, coverageRatios, profitabilityMetrics) {
    const debtToEBITDA = leverageRatios.debtToEBITDA.value || 10;
    const ebitdaCoverage = coverageRatios.ebitdaCoverage.value || 0;
    const ebitdaMargin = profitabilityMetrics.ebitdaMargin.value || 0;

    // Simplified Merton-style probability calculation
    let baseProb = 0;

    // Leverage component
    if (debtToEBITDA <= 2.0) baseProb += 0.005;
    else if (debtToEBITDA <= 4.0) baseProb += 0.02;
    else if (debtToEBITDA <= 6.0) baseProb += 0.05;
    else baseProb += 0.15;

    // Coverage component
    if (ebitdaCoverage >= 6.0) baseProb += 0.005;
    else if (ebitdaCoverage >= 3.0) baseProb += 0.02;
    else if (ebitdaCoverage >= 1.5) baseProb += 0.08;
    else baseProb += 0.25;

    // Profitability component
    if (ebitdaMargin >= 0.20) baseProb *= 0.8;
    else if (ebitdaMargin >= 0.10) baseProb *= 1.0;
    else baseProb *= 1.5;

    const probability = Math.min(Math.max(baseProb, 0), 1);

    return {
      probability,
      percentageFormat: (probability * 100).toFixed(2) + '%',
      riskCategory: this.categorizeDefaultRisk(probability),
      timeHorizon: '1-year',
      methodology: 'Credit metrics-based probability model',
      confidenceInterval: {
        lower: Math.max(probability * 0.7, 0),
        upper: Math.min(probability * 1.3, 1)
      }
    };
  }

  /**
   * Compare metrics to industry benchmarks
   * @param {Object} data - Financial data
   * @param {Object} leverageRatios - Leverage calculations
   * @param {Object} coverageRatios - Coverage calculations
   * @returns {Object} Industry comparison
   */
  compareToIndustry(data, leverageRatios, coverageRatios) {
    const industry = data.industry || 'Manufacturing';
    const benchmark = this.industryBenchmarks[industry] || this.industryBenchmarks['Manufacturing'];

    const debtToEBITDA = leverageRatios.debtToEBITDA.value || 0;
    const ebitdaCoverage = coverageRatios.ebitdaCoverage.value || 0;

    return {
      industry,
      metrics: {
        debtToEBITDA: {
          company: debtToEBITDA,
          industryAvg: benchmark.avgDebtToEBITDA,
          percentile: this.calculatePercentile(debtToEBITDA, benchmark.avgDebtToEBITDA),
          assessment: debtToEBITDA < benchmark.avgDebtToEBITDA ? 'Below industry average (favorable)' : 'Above industry average (concern)'
        },
        ebitdaCoverage: {
          company: ebitdaCoverage,
          industryAvg: benchmark.avgInterestCoverage,
          percentile: this.calculatePercentile(ebitdaCoverage, benchmark.avgInterestCoverage, true),
          assessment: ebitdaCoverage > benchmark.avgInterestCoverage ? 'Above industry average (favorable)' : 'Below industry average (concern)'
        }
      }
    };
  }

  /**
   * Helper methods for interpretation
   */
  interpretRatio(type, value) {
    const thresholds = {
      'debtToEBITDA': { good: 2.0, acceptable: 4.0 },
      'netDebtToEBITDA': { good: 1.5, acceptable: 3.5 },
      'debtToEquity': { good: 0.5, acceptable: 1.0 },
      'debtToAssets': { good: 0.3, acceptable: 0.6 }
    };

    const threshold = thresholds[type];
    if (!threshold) return 'No benchmark available';

    if (value <= threshold.good) return 'Strong';
    if (value <= threshold.acceptable) return 'Acceptable';
    return 'Weak';
  }

  interpretCoverage(type, value) {
    const thresholds = {
      'ebitdaCoverage': { good: 6.0, acceptable: 3.0 },
      'ebitCoverage': { good: 4.0, acceptable: 2.0 },
      'debtServiceCoverage': { good: 1.5, acceptable: 1.25 },
      'fcfCoverage': { good: 2.0, acceptable: 1.0 }
    };

    const threshold = thresholds[type];
    if (!threshold) return 'No benchmark available';

    if (value >= threshold.good) return 'Strong';
    if (value >= threshold.acceptable) return 'Acceptable';
    return 'Weak';
  }

  interpretLiquidity(type, value) {
    const thresholds = {
      'currentRatio': { good: 1.5, acceptable: 1.2 },
      'quickRatio': { good: 1.2, acceptable: 1.0 },
      'cashRatio': { good: 0.3, acceptable: 0.15 }
    };

    const threshold = thresholds[type];
    if (!threshold) return 'No benchmark available';

    if (value >= threshold.good) return 'Strong';
    if (value >= threshold.acceptable) return 'Acceptable';
    return 'Weak';
  }

  interpretProfitability(type, value) {
    const thresholds = {
      'ebitdaMargin': { good: 0.25, acceptable: 0.15 },
      'ebitMargin': { good: 0.15, acceptable: 0.10 },
      'netMargin': { good: 0.10, acceptable: 0.05 },
      'roa': { good: 0.08, acceptable: 0.04 },
      'roe': { good: 0.15, acceptable: 0.10 }
    };

    const threshold = thresholds[type];
    if (!threshold) return 'No benchmark available';

    if (value >= threshold.good) return 'Strong';
    if (value >= threshold.acceptable) return 'Acceptable';
    return 'Weak';
  }

  categorizeRisk(rating) {
    if (['AAA', 'AA', 'A'].includes(rating)) return 'Low Risk';
    if (rating === 'BBB') return 'Moderate Risk';
    if (['BB', 'B'].includes(rating)) return 'High Risk';
    return 'Very High Risk';
  }

  categorizeDefaultRisk(probability) {
    if (probability <= 0.01) return 'Very Low';
    if (probability <= 0.05) return 'Low';
    if (probability <= 0.15) return 'Moderate';
    if (probability <= 0.30) return 'High';
    return 'Very High';
  }

  calculatePercentile(value, benchmark, higherIsBetter = false) {
    const ratio = value / benchmark;
    if (higherIsBetter) {
      if (ratio >= 1.5) return 'Top 10%';
      if (ratio >= 1.2) return 'Top 25%';
      if (ratio >= 1.0) return 'Above Median';
      if (ratio >= 0.8) return 'Below Median';
      return 'Bottom 25%';
    } else {
      if (ratio <= 0.6) return 'Top 10%';
      if (ratio <= 0.8) return 'Top 25%';
      if (ratio <= 1.0) return 'Above Median';
      if (ratio <= 1.2) return 'Below Median';
      return 'Bottom 25%';
    }
  }

  generateRatingJustification(rating, debtToEBITDA, ebitdaCoverage) {
    return `${rating} rating based on debt/EBITDA of ${debtToEBITDA.toFixed(1)}x and EBITDA coverage of ${ebitdaCoverage.toFixed(1)}x. ${this.categorizeRisk(rating)} credit profile.`;
  }

  generateOverallAssessment(creditRating, defaultProbability) {
    const risk = this.categorizeRisk(creditRating.rating);
    const defaultRisk = this.categorizeDefaultRisk(defaultProbability.probability);
    
    return `Credit profile shows ${risk.toLowerCase()} with ${defaultRisk.toLowerCase()} default probability. ${creditRating.investmentGrade ? 'Investment grade' : 'Speculative grade'} rating.`;
  }

  generateRecommendations(leverageRatios, coverageRatios, liquidityMetrics, creditRating) {
    const recommendations = [];

    // Leverage recommendations
    if (leverageRatios.debtToEBITDA.value > 4.0) {
      recommendations.push({
        category: 'Leverage',
        priority: 'High',
        recommendation: 'Reduce debt levels to improve leverage ratios',
        impact: 'Credit rating improvement, lower cost of capital'
      });
    }

    // Coverage recommendations
    if (coverageRatios.ebitdaCoverage.value < 3.0) {
      recommendations.push({
        category: 'Coverage',
        priority: 'High',
        recommendation: 'Improve EBITDA generation or reduce interest expense',
        impact: 'Enhanced debt service capacity'
      });
    }

    // Liquidity recommendations
    if (liquidityMetrics.currentRatio.value < 1.2) {
      recommendations.push({
        category: 'Liquidity',
        priority: 'Medium',
        recommendation: 'Strengthen short-term liquidity position',
        impact: 'Improved financial flexibility'
      });
    }

    // Rating-specific recommendations
    if (!creditRating.investmentGrade) {
      recommendations.push({
        category: 'Credit Rating',
        priority: 'High',
        recommendation: 'Focus on achieving investment grade metrics',
        impact: 'Access to lower-cost debt markets'
      });
    }

    return recommendations;
  }
}

export default CreditAnalysisEngine;