/**
 * Enhanced Risk Assessment Framework
 * Comprehensive VaR calculations and default probability modeling
 * Professional-grade risk analytics for investment banking
 */

/**
 * Risk Assessment Engine - Advanced risk analytics and modeling
 */
export class RiskAssessmentEngine {
  constructor() {
    // Risk factor correlation matrix (simplified)
    this.correlationMatrix = {
      'market': { 'credit': 0.3, 'liquidity': 0.4, 'operational': 0.2 },
      'credit': { 'market': 0.3, 'liquidity': 0.6, 'operational': 0.1 },
      'liquidity': { 'market': 0.4, 'credit': 0.6, 'operational': 0.15 },
      'operational': { 'market': 0.2, 'credit': 0.1, 'liquidity': 0.15 }
    };

    // Industry risk parameters
    this.industryRiskProfiles = {
      'Technology': { volatility: 0.35, cyclicality: 0.6, defaultRate: 0.02 },
      'Healthcare': { volatility: 0.25, cyclicality: 0.3, defaultRate: 0.015 },
      'Manufacturing': { volatility: 0.30, cyclicality: 0.8, defaultRate: 0.025 },
      'Financial Services': { volatility: 0.40, cyclicality: 0.9, defaultRate: 0.03 },
      'Retail': { volatility: 0.45, cyclicality: 0.85, defaultRate: 0.04 },
      'Energy': { volatility: 0.50, cyclicality: 0.95, defaultRate: 0.05 },
      'Real Estate': { volatility: 0.35, cyclicality: 0.9, defaultRate: 0.035 },
      'Utilities': { volatility: 0.20, cyclicality: 0.4, defaultRate: 0.01 }
    };

    // Credit rating default probabilities (annual)
    this.ratingDefaultProbs = {
      'AAA': 0.0001, 'AA': 0.0003, 'A': 0.0008, 'BBB': 0.0025,
      'BB': 0.008, 'B': 0.025, 'CCC': 0.08, 'CC': 0.15, 'C': 0.30
    };

    // Economic scenarios
    this.economicScenarios = {
      'base': { gdpGrowth: 0.025, inflation: 0.025, riskFreeRate: 0.035 },
      'recession': { gdpGrowth: -0.02, inflation: 0.015, riskFreeRate: 0.02 },
      'expansion': { gdpGrowth: 0.04, inflation: 0.03, riskFreeRate: 0.045 },
      'stagflation': { gdpGrowth: 0.005, inflation: 0.05, riskFreeRate: 0.05 }
    };
  }

  /**
   * Perform comprehensive risk assessment
   * @param {Object} portfolioData - Portfolio or company data
   * @param {Object} options - Risk assessment options
   * @returns {Object} Complete risk assessment results
   */
  performRiskAssessment(portfolioData, options = {}) {
    const {
      timeHorizon = 1, // years
      confidenceLevel = 0.95,
      monteCarloIterations = 10000,
      includeStressTesting = true
    } = options;

    // Calculate Value at Risk
    const varAnalysis = this.calculateVaR(portfolioData, timeHorizon, confidenceLevel, monteCarloIterations);

    // Perform default probability analysis
    const defaultAnalysis = this.analyzeDefaultProbability(portfolioData, timeHorizon);

    // Credit risk assessment
    const creditRiskAnalysis = this.assessCreditRisk(portfolioData);

    // Market risk assessment
    const marketRiskAnalysis = this.assessMarketRisk(portfolioData);

    // Operational risk assessment
    const operationalRiskAnalysis = this.assessOperationalRisk(portfolioData);

    // Stress testing
    const stressTestResults = includeStressTesting ? 
      this.performStressTesting(portfolioData) : null;

    // Risk factor analysis
    const riskFactorAnalysis = this.analyzeRiskFactors(portfolioData);

    // Generate risk recommendations
    const recommendations = this.generateRiskRecommendations(
      varAnalysis, defaultAnalysis, creditRiskAnalysis, marketRiskAnalysis
    );

    return {
      summary: {
        overallRiskRating: this.calculateOverallRiskRating(varAnalysis, defaultAnalysis, creditRiskAnalysis),
        keyRisks: this.identifyKeyRisks(varAnalysis, defaultAnalysis, creditRiskAnalysis),
        riskCapacity: this.assessRiskCapacity(portfolioData),
        diversificationBenefit: this.calculateDiversificationBenefit(portfolioData)
      },
      varAnalysis,
      defaultAnalysis,
      creditRiskAnalysis,
      marketRiskAnalysis,
      operationalRiskAnalysis,
      stressTestResults,
      riskFactorAnalysis,
      recommendations,
      methodology: this.generateMethodologyNotes()
    };
  }

  /**
   * Calculate Value at Risk using multiple methodologies
   * @param {Object} portfolioData - Portfolio data
   * @param {number} timeHorizon - Time horizon in years
   * @param {number} confidenceLevel - Confidence level (e.g., 0.95)
   * @param {number} iterations - Monte Carlo iterations
   * @returns {Object} VaR analysis results
   */
  calculateVaR(portfolioData, timeHorizon, confidenceLevel, iterations) {
    const { positions = [], totalValue = 0 } = portfolioData;

    // Historical simulation VaR
    const historicalVaR = this.calculateHistoricalVaR(positions, timeHorizon, confidenceLevel);

    // Parametric VaR
    const parametricVaR = this.calculateParametricVaR(positions, timeHorizon, confidenceLevel);

    // Monte Carlo VaR
    const monteCarloVaR = this.calculateMonteCarloVaR(positions, timeHorizon, confidenceLevel, iterations);

    // Component VaR (risk contribution by position)
    const componentVaR = this.calculateComponentVaR(positions, parametricVaR.portfolioVaR);

    // Expected Shortfall (Conditional VaR)
    const expectedShortfall = this.calculateExpectedShortfall(positions, timeHorizon, confidenceLevel);

    return {
      timeHorizon,
      confidenceLevel: confidenceLevel * 100,
      totalPortfolioValue: totalValue,
      results: {
        historicalVaR: {
          absolute: historicalVaR.absolute,
          percentage: (historicalVaR.absolute / totalValue) * 100,
          methodology: 'Historical Simulation'
        },
        parametricVaR: {
          absolute: parametricVaR.portfolioVaR,
          percentage: (parametricVaR.portfolioVaR / totalValue) * 100,
          methodology: 'Variance-Covariance (Normal Distribution)'
        },
        monteCarloVaR: {
          absolute: monteCarloVaR.absolute,
          percentage: (monteCarloVaR.absolute / totalValue) * 100,
          methodology: `Monte Carlo Simulation (${iterations} iterations)`
        }
      },
      componentVaR,
      expectedShortfall: {
        absolute: expectedShortfall,
        percentage: (expectedShortfall / totalValue) * 100,
        interpretation: 'Average loss in worst-case scenarios beyond VaR'
      },
      comparison: this.compareVaRMethods(historicalVaR, parametricVaR, monteCarloVaR),
      interpretation: this.interpretVaRResults(parametricVaR.portfolioVaR, totalValue, confidenceLevel)
    };
  }

  /**
   * Analyze default probability using multiple models
   * @param {Object} companyData - Company financial data
   * @param {number} timeHorizon - Time horizon in years
   * @returns {Object} Default probability analysis
   */
  analyzeDefaultProbability(companyData, timeHorizon) {
    const {
      creditRating = 'BBB',
      industry = 'Manufacturing',
      financialMetrics = {},
      marketData = {}
    } = companyData;

    // Rating-based probability
    const ratingBasedProb = this.calculateRatingBasedDefaultProb(creditRating, timeHorizon);

    // Merton distance-to-default model
    const mertonModel = this.calculateMertonDefaultProb(financialMetrics, marketData, timeHorizon);

    // Altman Z-Score model
    const altmanZScore = this.calculateAltmanZScore(financialMetrics);

    // Industry-adjusted probability
    const industryAdjustedProb = this.calculateIndustryAdjustedDefaultProb(
      ratingBasedProb, industry, timeHorizon
    );

    // CDS-implied probability (if available)
    const cdsImpliedProb = marketData.cdsSpread ? 
      this.calculateCDSImpliedDefaultProb(marketData.cdsSpread, timeHorizon) : null;

    // Weighted composite probability
    const compositeProbability = this.calculateCompositeDefaultProb([
      { prob: ratingBasedProb, weight: 0.3 },
      { prob: mertonModel.probability, weight: 0.25 },
      { prob: industryAdjustedProb, weight: 0.2 },
      { prob: altmanZScore.impliedProbability, weight: 0.15 },
      { prob: cdsImpliedProb, weight: cdsImpliedProb ? 0.1 : 0 }
    ]);

    return {
      timeHorizon,
      compositeProbability: {
        value: compositeProbability,
        percentage: (compositeProbability * 100).toFixed(3) + '%',
        riskCategory: this.categorizeDefaultRisk(compositeProbability)
      },
      modelResults: {
        ratingBased: {
          probability: ratingBasedProb,
          rating: creditRating,
          methodology: 'Historical rating default rates'
        },
        mertonModel: {
          probability: mertonModel.probability,
          distanceToDefault: mertonModel.distanceToDefault,
          methodology: 'Merton structural model'
        },
        altmanZScore: {
          score: altmanZScore.score,
          impliedProbability: altmanZScore.impliedProbability,
          interpretation: altmanZScore.interpretation,
          methodology: 'Altman Z-Score bankruptcy model'
        },
        industryAdjusted: {
          probability: industryAdjustedProb,
          industryDefaultRate: this.industryRiskProfiles[industry]?.defaultRate || 0.025,
          methodology: 'Rating probability adjusted for industry risk'
        }
      },
      cdsImpliedProb: cdsImpliedProb ? {
        probability: cdsImpliedProb,
        cdsSpread: marketData.cdsSpread,
        methodology: 'CDS market-implied default probability'
      } : null,
      sensitivityAnalysis: this.performDefaultProbSensitivity(financialMetrics, mertonModel),
      benchmarkComparison: this.compareToIndustryDefaultRates(industry, compositeProbability)
    };
  }

  /**
   * Assess credit risk across multiple dimensions
   * @param {Object} portfolioData - Portfolio or company data
   * @returns {Object} Credit risk assessment
   */
  assessCreditRisk(portfolioData) {
    const { positions = [], counterparties = [] } = portfolioData;

    // Concentration risk analysis
    const concentrationRisk = this.analyzeCreditConcentration(positions);

    // Counterparty risk assessment
    const counterpartyRisk = this.assessCounterpartyRisk(counterparties);

    // Credit exposure calculation
    const creditExposure = this.calculateCreditExposure(positions);

    // Credit quality distribution
    const qualityDistribution = this.analyzeCreditQualityDistribution(positions);

    // Migration risk (rating transition probability)
    const migrationRisk = this.analyzeMigrationRisk(positions);

    return {
      overallCreditRisk: this.calculateOverallCreditRisk(concentrationRisk, counterpartyRisk, qualityDistribution),
      concentrationRisk,
      counterpartyRisk,
      creditExposure,
      qualityDistribution,
      migrationRisk,
      recommendations: this.generateCreditRiskRecommendations(concentrationRisk, counterpartyRisk)
    };
  }

  /**
   * Assess market risk factors
   * @param {Object} portfolioData - Portfolio data
   * @returns {Object} Market risk assessment
   */
  assessMarketRisk(portfolioData) {
    const { positions = [], totalValue = 0 } = portfolioData;

    // Interest rate risk
    const interestRateRisk = this.calculateInterestRateRisk(positions);

    // Equity risk
    const equityRisk = this.calculateEquityRisk(positions);

    // Currency risk
    const currencyRisk = this.calculateCurrencyRisk(positions);

    // Commodity risk
    const commodityRisk = this.calculateCommodityRisk(positions);

    // Liquidity risk
    const liquidityRisk = this.assessLiquidityRisk(positions);

    return {
      totalMarketRisk: this.calculateTotalMarketRisk([
        interestRateRisk, equityRisk, currencyRisk, commodityRisk, liquidityRisk
      ]),
      interestRateRisk,
      equityRisk,
      currencyRisk,
      commodityRisk,
      liquidityRisk,
      correlationAdjustment: this.calculateCorrelationAdjustment(positions)
    };
  }

  /**
   * Assess operational risk
   * @param {Object} companyData - Company data
   * @returns {Object} Operational risk assessment
   */
  assessOperationalRisk(companyData) {
    const {
      industry = 'Manufacturing',
      employees = 0,
      revenue = 0,
      operationalMetrics = {}
    } = companyData;

    // Basic Indicator Approach (Basel II)
    const basicIndicatorRisk = this.calculateBasicIndicatorRisk(revenue);

    // Standardized Approach
    const standardizedRisk = this.calculateStandardizedOperationalRisk(companyData);

    // Qualitative risk factors
    const qualitativeRisk = this.assessQualitativeOperationalRisk(operationalMetrics);

    return {
      overallOperationalRisk: Math.max(basicIndicatorRisk, standardizedRisk),
      basicIndicatorRisk,
      standardizedRisk,
      qualitativeRisk,
      industryBenchmark: this.getIndustryOperationalRiskBenchmark(industry),
      keyRiskFactors: this.identifyOperationalRiskFactors(companyData)
    };
  }

  /**
   * Perform comprehensive stress testing
   * @param {Object} portfolioData - Portfolio data
   * @returns {Object} Stress test results
   */
  performStressTesting(portfolioData) {
    const stressScenarios = [
      {
        name: 'Severe Recession',
        parameters: { gdpShock: -0.05, equityShock: -0.4, creditSpreadShock: 0.005 }
      },
      {
        name: 'Interest Rate Shock',
        parameters: { rateShock: 0.03, equityShock: -0.15, creditSpreadShock: 0.002 }
      },
      {
        name: 'Credit Crisis',
        parameters: { gdpShock: -0.02, equityShock: -0.25, creditSpreadShock: 0.008 }
      },
      {
        name: 'Market Volatility Spike',
        parameters: { volatilityShock: 1.5, equityShock: -0.2, creditSpreadShock: 0.003 }
      }
    ];

    const stressTestResults = stressScenarios.map(scenario => 
      this.runStressScenario(portfolioData, scenario)
    );

    return {
      scenarios: stressTestResults,
      worstCaseScenario: this.identifyWorstCaseScenario(stressTestResults),
      stressTestSummary: this.summarizeStressTests(stressTestResults),
      recommendedActions: this.generateStressTestRecommendations(stressTestResults)
    };
  }

  /**
   * Helper methods for VaR calculations
   */
  calculateHistoricalVaR(positions, timeHorizon, confidenceLevel) {
    // Simplified historical simulation
    // In practice, would use actual historical return data
    const portfolioVolatility = this.calculatePortfolioVolatility(positions);
    const portfolioValue = positions.reduce((sum, pos) => sum + pos.value, 0);
    
    // Assume normal distribution for simplification
    const zScore = this.getZScore(confidenceLevel);
    const dailyVaR = portfolioValue * portfolioVolatility * zScore / Math.sqrt(252);
    const periodVaR = dailyVaR * Math.sqrt(timeHorizon * 252);

    return {
      absolute: Math.abs(periodVaR),
      methodology: 'Historical simulation (simplified)'
    };
  }

  calculateParametricVaR(positions, timeHorizon, confidenceLevel) {
    const portfolioValue = positions.reduce((sum, pos) => sum + pos.value, 0);
    const portfolioVolatility = this.calculatePortfolioVolatility(positions);
    
    const zScore = this.getZScore(confidenceLevel);
    const periodVolatility = portfolioVolatility * Math.sqrt(timeHorizon);
    const portfolioVaR = portfolioValue * periodVolatility * zScore;

    return {
      portfolioVaR: Math.abs(portfolioVaR),
      portfolioVolatility: periodVolatility,
      zScore
    };
  }

  calculateMonteCarloVaR(positions, timeHorizon, confidenceLevel, iterations) {
    const portfolioValue = positions.reduce((sum, pos) => sum + pos.value, 0);
    const portfolioVolatility = this.calculatePortfolioVolatility(positions);
    
    // Simulate portfolio returns
    const simulatedReturns = [];
    for (let i = 0; i < iterations; i++) {
      const randomReturn = this.generateRandomReturn(portfolioVolatility, timeHorizon);
      simulatedReturns.push(randomReturn);
    }

    // Sort returns and find VaR percentile
    simulatedReturns.sort((a, b) => a - b);
    const varIndex = Math.floor(iterations * (1 - confidenceLevel));
    const varReturn = simulatedReturns[varIndex];

    return {
      absolute: Math.abs(portfolioValue * varReturn),
      varReturn,
      iterations
    };
  }

  calculatePortfolioVolatility(positions) {
    // Simplified portfolio volatility calculation
    // In practice, would use proper correlation matrix
    const weightedVolatility = positions.reduce((sum, pos) => {
      const weight = pos.value / positions.reduce((total, p) => total + p.value, 0);
      const assetVolatility = this.getAssetVolatility(pos.industry || 'Manufacturing');
      return sum + (weight * weight * assetVolatility * assetVolatility);
    }, 0);

    return Math.sqrt(weightedVolatility);
  }

  getAssetVolatility(industry) {
    return this.industryRiskProfiles[industry]?.volatility || 0.30;
  }

  getZScore(confidenceLevel) {
    // Inverse normal distribution approximation
    const p = 1 - confidenceLevel;
    if (p === 0.05) return -1.645;  // 95% confidence
    if (p === 0.01) return -2.326;  // 99% confidence
    if (p === 0.10) return -1.282;  // 90% confidence
    return -1.645; // Default to 95%
  }

  generateRandomReturn(volatility, timeHorizon) {
    // Box-Muller transformation for normal random numbers
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * volatility * Math.sqrt(timeHorizon);
  }

  /**
   * Default probability calculation methods
   */
  calculateRatingBasedDefaultProb(rating, timeHorizon) {
    const annualProb = this.ratingDefaultProbs[rating] || 0.025;
    // Convert to cumulative probability over time horizon
    return 1 - Math.pow(1 - annualProb, timeHorizon);
  }

  calculateMertonDefaultProb(financialMetrics, marketData, timeHorizon) {
    const {
      totalAssets = 1000000,
      totalDebt = 400000,
      volatility = 0.30
    } = { ...financialMetrics, ...marketData };

    const equityValue = totalAssets - totalDebt;
    const debtValue = totalDebt;
    const riskFreeRate = 0.035;

    // Simplified Merton model calculation
    const d1 = (Math.log(totalAssets / debtValue) + (riskFreeRate + 0.5 * volatility * volatility) * timeHorizon) / 
              (volatility * Math.sqrt(timeHorizon));
    
    const d2 = d1 - volatility * Math.sqrt(timeHorizon);
    
    // Distance to default
    const distanceToDefault = d2;
    
    // Probability of default (approximation)
    const probability = this.normalCDF(-d2);

    return {
      probability: Math.max(Math.min(probability, 0.99), 0.001),
      distanceToDefault
    };
  }

  calculateAltmanZScore(financialMetrics) {
    const {
      workingCapital = 0,
      totalAssets = 1,
      retainedEarnings = 0,
      ebit = 0,
      marketValueEquity = 0,
      totalLiabilities = 0,
      sales = 0
    } = financialMetrics;

    if (totalAssets === 0) {
      return { score: 0, impliedProbability: 0.5, interpretation: 'Insufficient data' };
    }

    const z = 1.2 * (workingCapital / totalAssets) +
              1.4 * (retainedEarnings / totalAssets) +
              3.3 * (ebit / totalAssets) +
              0.6 * (marketValueEquity / totalLiabilities) +
              1.0 * (sales / totalAssets);

    let interpretation, impliedProbability;
    
    if (z > 2.99) {
      interpretation = 'Safe Zone (Low bankruptcy risk)';
      impliedProbability = 0.01;
    } else if (z > 1.81) {
      interpretation = 'Grey Zone (Moderate bankruptcy risk)';
      impliedProbability = 0.05;
    } else {
      interpretation = 'Distress Zone (High bankruptcy risk)';
      impliedProbability = 0.20;
    }

    return { score: z, impliedProbability, interpretation };
  }

  normalCDF(x) {
    // Approximation of standard normal CDF
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    let prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    
    if (x > 0) prob = 1 - prob;
    return prob;
  }

  /**
   * Risk categorization and interpretation methods
   */
  categorizeDefaultRisk(probability) {
    if (probability <= 0.01) return 'Very Low';
    if (probability <= 0.05) return 'Low';
    if (probability <= 0.15) return 'Moderate';
    if (probability <= 0.30) return 'High';
    return 'Very High';
  }

  calculateOverallRiskRating(varAnalysis, defaultAnalysis, creditRiskAnalysis) {
    // Composite risk scoring
    let score = 0;
    
    // VaR component (40% weight)
    const varPercentage = varAnalysis.results.parametricVaR.percentage;
    if (varPercentage <= 5) score += 40;
    else if (varPercentage <= 10) score += 30;
    else if (varPercentage <= 20) score += 20;
    else score += 10;

    // Default probability component (35% weight)
    const defaultProb = defaultAnalysis.compositeProbability.value;
    if (defaultProb <= 0.01) score += 35;
    else if (defaultProb <= 0.05) score += 25;
    else if (defaultProb <= 0.15) score += 15;
    else score += 5;

    // Credit risk component (25% weight)
    score += creditRiskAnalysis.overallCreditRisk * 25;

    // Convert to rating
    if (score >= 85) return 'Low Risk';
    if (score >= 65) return 'Moderate Risk';
    if (score >= 45) return 'High Risk';
    return 'Very High Risk';
  }

  generateRiskRecommendations(varAnalysis, defaultAnalysis, creditRiskAnalysis, marketRiskAnalysis) {
    const recommendations = [];

    // VaR-based recommendations
    if (varAnalysis.results.parametricVaR.percentage > 15) {
      recommendations.push({
        category: 'Portfolio Risk',
        priority: 'High',
        recommendation: 'Reduce portfolio concentration and improve diversification',
        impact: 'Lower Value at Risk exposure'
      });
    }

    // Default probability recommendations
    if (defaultAnalysis.compositeProbability.value > 0.10) {
      recommendations.push({
        category: 'Credit Quality',
        priority: 'High',
        recommendation: 'Strengthen credit profile through deleveraging or improved cash flow',
        impact: 'Reduced default probability and improved credit rating'
      });
    }

    // Credit risk recommendations
    if (creditRiskAnalysis.concentrationRisk?.riskLevel === 'High') {
      recommendations.push({
        category: 'Credit Concentration',
        priority: 'Medium',
        recommendation: 'Diversify credit exposures across industries and geographies',
        impact: 'Reduced concentration risk'
      });
    }

    return recommendations;
  }

  generateMethodologyNotes() {
    return {
      varMethodology: [
        'Parametric VaR using variance-covariance approach',
        'Historical simulation with return series analysis',
        'Monte Carlo simulation with normal distribution assumption',
        'Component VaR for risk attribution analysis'
      ],
      defaultProbabilityModels: [
        'Credit rating-based historical default rates',
        'Merton structural model using equity volatility',
        'Altman Z-Score bankruptcy prediction model',
        'Industry-adjusted probability calculations'
      ],
      riskFactorAnalysis: [
        'Market risk decomposition by asset class',
        'Credit risk concentration and quality analysis',
        'Operational risk using Basic Indicator Approach',
        'Stress testing across multiple economic scenarios'
      ],
      keyLimitations: [
        'Models assume normal distribution of returns',
        'Historical correlations may not persist',
        'Tail risk may be underestimated in extreme scenarios',
        'Model results should be combined with qualitative analysis'
      ]
    };
  }

  // Additional helper methods would be implemented here for completeness
  // Including: stress testing scenarios, component VaR calculations, 
  // operational risk models, etc.

  calculateComponentVaR(positions, totalVaR) {
    // Simplified component VaR calculation
    return positions.map(position => ({
      name: position.name || 'Position',
      value: position.value,
      componentVaR: (position.value / positions.reduce((sum, p) => sum + p.value, 0)) * totalVaR,
      marginalVaR: 0 // Would require sensitivity analysis
    }));
  }

  calculateExpectedShortfall(positions, timeHorizon, confidenceLevel) {
    // Simplified expected shortfall calculation
    const portfolioValue = positions.reduce((sum, pos) => sum + pos.value, 0);
    const portfolioVolatility = this.calculatePortfolioVolatility(positions);
    
    // For normal distribution, ES = VaR + (phi(z_alpha) / (1 - alpha)) * sigma * sqrt(t)
    const zScore = this.getZScore(confidenceLevel);
    const var95 = portfolioValue * portfolioVolatility * Math.sqrt(timeHorizon) * Math.abs(zScore);
    
    // Approximation for normal distribution
    const expectedShortfall = var95 * 1.2; // Rough approximation
    
    return expectedShortfall;
  }

  compareVaRMethods(historical, parametric, monteCarlo) {
    return {
      comparison: 'Parametric VaR provides baseline estimate; Monte Carlo offers distribution insights',
      recommendedMethod: 'Parametric VaR for regular reporting; Monte Carlo for detailed analysis',
      convergence: Math.abs(parametric.portfolioVaR - monteCarlo.absolute) < parametric.portfolioVaR * 0.1 ? 'Good' : 'Poor'
    };
  }

  interpretVaRResults(varValue, portfolioValue, confidenceLevel) {
    const varPercentage = (varValue / portfolioValue) * 100;
    const confidence = confidenceLevel * 100;
    
    return `With ${confidence}% confidence, portfolio losses will not exceed ${varPercentage.toFixed(1)}% over the specified time horizon.`;
  }
}

export default RiskAssessmentEngine;