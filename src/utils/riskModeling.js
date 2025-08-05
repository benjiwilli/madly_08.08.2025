// Risk Modeling Framework - Comprehensive risk assessment for M&A transactions
// Multi-factor risk analysis, credit assessment, and stress testing capabilities

export class RiskAssessmentEngine {
  constructor(config = {}) {
    this.config = {
      industryRiskWeights: {
        market: 0.25,
        operational: 0.30,
        financial: 0.25,
        regulatory: 0.20
      },
      stressScenarios: {
        mild: { revenueDecline: -0.10, marginCompression: -0.02, multipleContraction: -0.15 },
        moderate: { revenueDecline: -0.20, marginCompression: -0.05, multipleContraction: -0.30 },
        severe: { revenueDecline: -0.35, marginCompression: -0.08, multipleContraction: -0.50 }
      },
      ...config
    };
  }

  // Comprehensive risk assessment
  assessComprehensiveRisk(companyData, industryContext = {}) {
    const riskFactors = {
      market: this.assessMarketRisk(companyData, industryContext),
      operational: this.assessOperationalRisk(companyData),
      financial: this.assessFinancialRisk(companyData),
      regulatory: this.assessRegulatoryRisk(companyData, industryContext),
      esg: this.assessESGRisk(companyData)
    };

    // Calculate weighted composite risk score
    const weights = this.config.industryRiskWeights;
    const compositeScore = (
      riskFactors.market.score * weights.market +
      riskFactors.operational.score * weights.operational +
      riskFactors.financial.score * weights.financial +
      riskFactors.regulatory.score * weights.regulatory
    );

    const riskRating = this.calculateRiskRating(compositeScore);

    return {
      compositeScore,
      riskRating,
      riskFactors,
      recommendations: this.generateRiskRecommendations(riskFactors, compositeScore),
      mitigationStrategies: this.suggestMitigationStrategies(riskFactors)
    };
  }

  // Market risk assessment
  assessMarketRisk(companyData, industryContext) {
    const factors = {
      marketConcentration: this.assessMarketConcentration(companyData),
      competitivePosition: this.assessCompetitivePosition(companyData, industryContext),
      cyclicality: this.assessCyclicality(companyData, industryContext),
      growthSustainability: this.assessGrowthSustainability(companyData),
      customerConcentration: this.assessCustomerConcentration(companyData)
    };

    const score = this.calculateFactorScore(factors);
    
    return {
      score,
      rating: this.scoreToRating(score),
      factors,
      keyRisks: this.identifyMarketRisks(factors),
      impactAnalysis: {
        revenueVolatility: this.calculateRevenueVolatility(companyData),
        marketShareTrend: this.analyzeMarketShareTrend(companyData),
        pricingPower: this.assessPricingPower(companyData)
      }
    };
  }

  // Operational risk assessment
  assessOperationalRisk(companyData) {
    const factors = {
      managementQuality: this.assessManagementQuality(companyData),
      operationalEfficiency: this.assessOperationalEfficiency(companyData),
      scalability: this.assessScalability(companyData),
      technologyRisk: this.assessTechnologyRisk(companyData),
      supplierDependence: this.assessSupplierDependence(companyData),
      keyPersonRisk: this.assessKeyPersonRisk(companyData)
    };

    const score = this.calculateFactorScore(factors);

    return {
      score,
      rating: this.scoreToRating(score),
      factors,
      keyRisks: this.identifyOperationalRisks(factors),
      impactAnalysis: {
        operatingLeverage: this.calculateOperatingLeverage(companyData),
        marginStability: this.assessMarginStability(companyData),
        capexRequirements: this.assessCapexRequirements(companyData)
      }
    };
  }

  // Financial risk assessment
  assessFinancialRisk(companyData) {
    const factors = {
      creditRisk: this.assessCreditRisk(companyData),
      liquidityRisk: this.assessLiquidityRisk(companyData),
      leverageRisk: this.assessLeverageRisk(companyData),
      earningsQuality: this.assessEarningsQuality(companyData),
      cashFlowStability: this.assessCashFlowStability(companyData),
      workingCapitalRisk: this.assessWorkingCapitalRisk(companyData)
    };

    const score = this.calculateFactorScore(factors);

    return {
      score,
      rating: this.scoreToRating(score),
      factors,
      keyRisks: this.identifyFinancialRisks(factors),
      impactAnalysis: {
        debtCapacity: this.calculateDebtCapacity(companyData),
        interestCoverage: this.calculateInterestCoverage(companyData),
        cashConversion: this.calculateCashConversionCycle(companyData)
      }
    };
  }

  // Regulatory risk assessment
  assessRegulatoryRisk(companyData, industryContext) {
    const factors = {
      regulatoryCompliance: this.assessRegulatoryCompliance(companyData, industryContext),
      licenseRisk: this.assessLicenseRisk(companyData),
      litigationRisk: this.assessLitigationRisk(companyData),
      taxRisk: this.assessTaxRisk(companyData),
      environmentalRisk: this.assessEnvironmentalRisk(companyData)
    };

    const score = this.calculateFactorScore(factors);

    return {
      score,
      rating: this.scoreToRating(score),
      factors,
      keyRisks: this.identifyRegulatoryRisks(factors, industryContext),
      impactAnalysis: {
        complianceCosts: this.estimateComplianceCosts(companyData, industryContext),
        regulatoryCapital: this.assessRegulatoryCapital(companyData),
        litigationProvisions: this.assessLitigationProvisions(companyData)
      }
    };
  }

  // ESG risk assessment
  assessESGRisk(companyData) {
    const factors = {
      environmental: this.assessEnvironmentalFactors(companyData),
      social: this.assessSocialFactors(companyData),
      governance: this.assessGovernanceFactors(companyData)
    };

    const score = this.calculateFactorScore(factors);

    return {
      score,
      rating: this.scoreToRating(score),
      factors,
      impactAnalysis: {
        reputationalRisk: this.assessReputationalRisk(companyData),
        stakeholderRisk: this.assessStakeholderRisk(companyData),
        sustainabilityMetrics: this.calculateSustainabilityMetrics(companyData)
      }
    };
  }

  // Stress testing engine
  performStressTesting(companyData, scenarios = this.config.stressScenarios) {
    const baseValuation = this.calculateBaseValuation(companyData);
    const stressResults = {};

    Object.entries(scenarios).forEach(([scenarioName, stressFactors]) => {
      const stressedData = this.applyStressFactors(companyData, stressFactors);
      const stressedValuation = this.calculateBaseValuation(stressedData);
      
      const impact = {
        valuationChange: stressedValuation - baseValuation,
        valuationChangePercent: ((stressedValuation - baseValuation) / baseValuation) * 100,
        newValuation: stressedValuation,
        breakeven: this.calculateBreakevenMetrics(stressedData),
        recoveryTime: this.estimateRecoveryTime(stressFactors)
      };

      stressResults[scenarioName] = {
        scenario: stressFactors,
        impact,
        stressedMetrics: this.calculateKeyMetrics(stressedData),
        riskMitigation: this.suggestStressMitigation(scenarioName, impact)
      };
    });

    return {
      baseValuation,
      baseMetrics: this.calculateKeyMetrics(companyData),
      stressResults,
      summary: this.summarizeStressResults(stressResults),
      recommendations: this.generateStressRecommendations(stressResults)
    };
  }

  // Credit analysis
  performCreditAnalysis(companyData) {
    const creditMetrics = {
      // Leverage ratios
      totalDebtToEBITDA: (companyData.totalDebt || 0) / (companyData.adjustedEBITDA || 1),
      netDebtToEBITDA: ((companyData.totalDebt || 0) - (companyData.cash || 0)) / (companyData.adjustedEBITDA || 1),
      debtToEquity: (companyData.totalDebt || 0) / (companyData.equity || 1),
      
      // Coverage ratios
      interestCoverage: (companyData.adjustedEBITDA || 0) / (companyData.interestExpense || 1),
      fixedChargeCoverage: (companyData.adjustedEBITDA || 0) / ((companyData.interestExpense || 0) + (companyData.leaseExpense || 0)),
      debtServiceCoverage: (companyData.freeCashFlow || 0) / (companyData.debtService || 1),
      
      // Liquidity ratios
      currentRatio: (companyData.currentAssets || 0) / (companyData.currentLiabilities || 1),
      quickRatio: ((companyData.currentAssets || 0) - (companyData.inventory || 0)) / (companyData.currentLiabilities || 1),
      cashRatio: (companyData.cash || 0) / (companyData.currentLiabilities || 1)
    };

    const creditRating = this.calculateCreditRating(creditMetrics);
    const debtCapacity = this.calculateMaxDebtCapacity(companyData);
    const covenantAnalysis = this.analyzeCovariants(companyData, creditMetrics);

    return {
      creditRating,
      creditMetrics,
      debtCapacity,
      covenantAnalysis,
      recommendations: this.generateCreditRecommendations(creditRating, creditMetrics),
      warningSignals: this.identifyWarningSignals(creditMetrics)
    };
  }

  // Helper methods for factor assessment
  assessMarketConcentration(companyData) {
    const hhi = companyData.marketHHI || 2500; // Herfindahl-Hirschman Index
    if (hhi > 2500) return { score: 0.8, risk: 'High', reason: 'Highly concentrated market' };
    if (hhi > 1500) return { score: 0.5, risk: 'Medium', reason: 'Moderately concentrated market' };
    return { score: 0.2, risk: 'Low', reason: 'Competitive market' };
  }

  assessCompetitivePosition(companyData, industryContext) {
    const marketShare = companyData.marketShare || 0;
    const growthRate = companyData.revenueGrowth || 0;
    const industryGrowth = industryContext.industryGrowth || 0;
    
    const relativeGrowth = growthRate - industryGrowth;
    
    if (marketShare > 0.25 && relativeGrowth > 0) return { score: 0.2, risk: 'Low', reason: 'Market leader with superior growth' };
    if (marketShare > 0.15 || relativeGrowth > 0.05) return { score: 0.4, risk: 'Medium', reason: 'Strong competitive position' };
    return { score: 0.7, risk: 'High', reason: 'Weak competitive position' };
  }

  assessCyclicality(companyData, industryContext) {
    const beta = companyData.beta || 1.0;
    const revenueVolatility = companyData.revenueVolatility || 0.15;
    
    if (beta > 1.5 || revenueVolatility > 0.25) return { score: 0.8, risk: 'High', reason: 'Highly cyclical business' };
    if (beta > 1.2 || revenueVolatility > 0.15) return { score: 0.5, risk: 'Medium', reason: 'Moderately cyclical' };
    return { score: 0.2, risk: 'Low', reason: 'Defensive business model' };
  }

  assessGrowthSustainability(companyData) {
    const revenueGrowth = companyData.revenueGrowth || 0;
    const profitMargin = (companyData.adjustedEBITDA || 0) / (companyData.revenue || 1);
    const reinvestmentRate = companyData.reinvestmentRate || 0.3;
    
    // Assess if growth is sustainable based on profitability and reinvestment
    if (revenueGrowth > 0.2 && profitMargin < 0.1) return { score: 0.8, risk: 'High', reason: 'High growth with low profitability' };
    if (revenueGrowth > 0.15 && profitMargin < 0.15) return { score: 0.6, risk: 'Medium', reason: 'Moderate growth sustainability concerns' };
    if (revenueGrowth > 0.1 && profitMargin > 0.2) return { score: 0.3, risk: 'Low', reason: 'Sustainable growth with good profitability' };
    return { score: 0.2, risk: 'Low', reason: 'Conservative growth profile' };
  }

  assessCustomerConcentration(companyData) {
    const top5CustomerPct = companyData.top5CustomerPercentage || 0;
    
    if (top5CustomerPct > 0.5) return { score: 0.9, risk: 'High', reason: 'High customer concentration risk' };
    if (top5CustomerPct > 0.3) return { score: 0.6, risk: 'Medium', reason: 'Moderate customer concentration' };
    return { score: 0.2, risk: 'Low', reason: 'Diversified customer base' };
  }

  assessCreditRisk(companyData) {
    const debtToEbitda = (companyData.totalDebt || 0) / (companyData.adjustedEBITDA || 1);
    const interestCoverage = (companyData.adjustedEBITDA || 0) / (companyData.interestExpense || 1);
    
    if (debtToEbitda > 5 || interestCoverage < 2) return { score: 0.9, risk: 'High', reason: 'High leverage and low coverage' };
    if (debtToEbitda > 3 || interestCoverage < 4) return { score: 0.6, risk: 'Medium', reason: 'Moderate leverage' };
    return { score: 0.2, risk: 'Low', reason: 'Conservative capital structure' };
  }

  // Additional missing assessment methods
  assessManagementQuality(companyData) {
    const managementScore = companyData.managementScore || 0.5;
    const turnoverRate = companyData.managementTurnover || 0.1;
    
    if (managementScore < 0.3 || turnoverRate > 0.3) return { score: 0.8, risk: 'High', reason: 'Poor management quality or high turnover' };
    if (managementScore < 0.6 || turnoverRate > 0.15) return { score: 0.5, risk: 'Medium', reason: 'Moderate management concerns' };
    return { score: 0.2, risk: 'Low', reason: 'Strong management team' };
  }

  assessOperationalEfficiency(companyData) {
    const ebitdaMargin = (companyData.adjustedEBITDA || 0) / (companyData.revenue || 1);
    const assetTurnover = (companyData.revenue || 0) / (companyData.totalAssets || 1);
    
    if (ebitdaMargin < 0.1 || assetTurnover < 0.5) return { score: 0.7, risk: 'High', reason: 'Low operational efficiency' };
    if (ebitdaMargin < 0.15 || assetTurnover < 1.0) return { score: 0.5, risk: 'Medium', reason: 'Moderate operational efficiency' };
    return { score: 0.2, risk: 'Low', reason: 'High operational efficiency' };
  }

  assessScalability(companyData) {
    const fixedCostRatio = (companyData.fixedCosts || 0) / (companyData.revenue || 1);
    const variableCostRatio = (companyData.variableCosts || 0) / (companyData.revenue || 1);
    
    if (fixedCostRatio > 0.4) return { score: 0.8, risk: 'High', reason: 'High fixed costs limit scalability' };
    if (fixedCostRatio > 0.25) return { score: 0.5, risk: 'Medium', reason: 'Moderate scalability concerns' };
    return { score: 0.2, risk: 'Low', reason: 'Good scalability potential' };
  }

  assessTechnologyRisk(companyData) {
    const techInvestment = companyData.techInvestmentRatio || 0.05;
    const systemAge = companyData.systemAge || 5;
    
    if (techInvestment < 0.02 || systemAge > 10) return { score: 0.7, risk: 'High', reason: 'Outdated technology infrastructure' };
    if (techInvestment < 0.05 || systemAge > 7) return { score: 0.5, risk: 'Medium', reason: 'Moderate technology risk' };
    return { score: 0.2, risk: 'Low', reason: 'Modern technology infrastructure' };
  }

  assessSupplierDependence(companyData) {
    const top5SupplierPct = companyData.top5SupplierPercentage || 0;
    
    if (top5SupplierPct > 0.6) return { score: 0.8, risk: 'High', reason: 'High supplier concentration' };
    if (top5SupplierPct > 0.4) return { score: 0.5, risk: 'Medium', reason: 'Moderate supplier concentration' };
    return { score: 0.2, risk: 'Low', reason: 'Diversified supplier base' };
  }

  assessKeyPersonRisk(companyData) {
    const keyPersonDependency = companyData.keyPersonDependency || 0.3;
    
    if (keyPersonDependency > 0.5) return { score: 0.9, risk: 'High', reason: 'High dependency on key personnel' };
    if (keyPersonDependency > 0.3) return { score: 0.6, risk: 'Medium', reason: 'Moderate key person risk' };
    return { score: 0.2, risk: 'Low', reason: 'Low key person dependency' };
  }

  assessLiquidityRisk(companyData) {
    const currentRatio = (companyData.currentAssets || 0) / (companyData.currentLiabilities || 1);
    const quickRatio = ((companyData.currentAssets || 0) - (companyData.inventory || 0)) / (companyData.currentLiabilities || 1);
    
    if (currentRatio < 1.0 || quickRatio < 0.5) return { score: 0.8, risk: 'High', reason: 'Poor liquidity position' };
    if (currentRatio < 1.5 || quickRatio < 1.0) return { score: 0.5, risk: 'Medium', reason: 'Moderate liquidity concerns' };
    return { score: 0.2, risk: 'Low', reason: 'Strong liquidity position' };
  }

  assessLeverageRisk(companyData) {
    const debtToEbitda = (companyData.totalDebt || 0) / (companyData.adjustedEBITDA || 1);
    const debtToEquity = (companyData.totalDebt || 0) / (companyData.equity || 1);
    
    if (debtToEbitda > 4 || debtToEquity > 1.0) return { score: 0.8, risk: 'High', reason: 'High leverage risk' };
    if (debtToEbitda > 2.5 || debtToEquity > 0.5) return { score: 0.5, risk: 'Medium', reason: 'Moderate leverage' };
    return { score: 0.2, risk: 'Low', reason: 'Conservative leverage' };
  }

  assessEarningsQuality(companyData) {
    const cashFlowToEarnings = (companyData.operatingCashFlow || 0) / (companyData.netIncome || 1);
    const workingCapitalRatio = (companyData.currentAssets || 0) / (companyData.currentLiabilities || 1);
    
    if (cashFlowToEarnings < 0.8 || workingCapitalRatio < 1.0) return { score: 0.7, risk: 'High', reason: 'Poor earnings quality' };
    if (cashFlowToEarnings < 1.0 || workingCapitalRatio < 1.5) return { score: 0.5, risk: 'Medium', reason: 'Moderate earnings quality' };
    return { score: 0.2, risk: 'Low', reason: 'High earnings quality' };
  }

  assessCashFlowStability(companyData) {
    const cashFlowVolatility = companyData.cashFlowVolatility || 0.2;
    const freeCashFlow = companyData.freeCashFlow || 0;
    const revenue = companyData.revenue || 1;
    
    if (cashFlowVolatility > 0.3 || freeCashFlow < 0) return { score: 0.8, risk: 'High', reason: 'Unstable cash flows' };
    if (cashFlowVolatility > 0.2 || freeCashFlow < revenue * 0.05) return { score: 0.5, risk: 'Medium', reason: 'Moderate cash flow stability' };
    return { score: 0.2, risk: 'Low', reason: 'Stable cash flows' };
  }

  assessWorkingCapitalRisk(companyData) {
    const workingCapitalRatio = (companyData.currentAssets || 0) / (companyData.currentLiabilities || 1);
    const inventoryTurnover = (companyData.costOfGoodsSold || 0) / (companyData.inventory || 1);
    
    if (workingCapitalRatio < 1.0 || inventoryTurnover < 2) return { score: 0.7, risk: 'High', reason: 'Poor working capital management' };
    if (workingCapitalRatio < 1.5 || inventoryTurnover < 4) return { score: 0.5, risk: 'Medium', reason: 'Moderate working capital risk' };
    return { score: 0.2, risk: 'Low', reason: 'Efficient working capital management' };
  }

  assessRegulatoryCompliance(companyData, industryContext) {
    const complianceScore = companyData.complianceScore || 0.7;
    const regulatoryFines = companyData.regulatoryFines || 0;
    
    if (complianceScore < 0.5 || regulatoryFines > 0) return { score: 0.8, risk: 'High', reason: 'Regulatory compliance issues' };
    if (complianceScore < 0.8) return { score: 0.5, risk: 'Medium', reason: 'Moderate compliance concerns' };
    return { score: 0.2, risk: 'Low', reason: 'Strong regulatory compliance' };
  }

  assessLicenseRisk(companyData) {
    const licenseExpiry = companyData.licenseExpiry || 5;
    const licenseRenewalRisk = companyData.licenseRenewalRisk || 0.2;
    
    if (licenseExpiry < 1 || licenseRenewalRisk > 0.5) return { score: 0.8, risk: 'High', reason: 'High license renewal risk' };
    if (licenseExpiry < 3 || licenseRenewalRisk > 0.3) return { score: 0.5, risk: 'Medium', reason: 'Moderate license risk' };
    return { score: 0.2, risk: 'Low', reason: 'Low license risk' };
  }

  assessLitigationRisk(companyData) {
    const pendingLitigation = companyData.pendingLitigation || 0;
    const litigationExposure = companyData.litigationExposure || 0;
    const revenue = companyData.revenue || 1;
    
    if (pendingLitigation > 3 || litigationExposure > revenue * 0.1) return { score: 0.8, risk: 'High', reason: 'High litigation exposure' };
    if (pendingLitigation > 1 || litigationExposure > revenue * 0.05) return { score: 0.5, risk: 'Medium', reason: 'Moderate litigation risk' };
    return { score: 0.2, risk: 'Low', reason: 'Low litigation risk' };
  }

  assessTaxRisk(companyData) {
    const effectiveTaxRate = companyData.effectiveTaxRate || 0.25;
    const taxDisputes = companyData.taxDisputes || 0;
    
    if (effectiveTaxRate < 0.15 || taxDisputes > 0) return { score: 0.7, risk: 'High', reason: 'Tax compliance issues' };
    if (effectiveTaxRate < 0.2) return { score: 0.5, risk: 'Medium', reason: 'Moderate tax risk' };
    return { score: 0.2, risk: 'Low', reason: 'Low tax risk' };
  }

  assessEnvironmentalRisk(companyData) {
    const environmentalScore = companyData.environmentalScore || 0.7;
    const environmentalFines = companyData.environmentalFines || 0;
    
    if (environmentalScore < 0.5 || environmentalFines > 0) return { score: 0.7, risk: 'High', reason: 'Environmental compliance issues' };
    if (environmentalScore < 0.8) return { score: 0.5, risk: 'Medium', reason: 'Moderate environmental risk' };
    return { score: 0.2, risk: 'Low', reason: 'Low environmental risk' };
  }

  assessEnvironmentalFactors(companyData) {
    const carbonFootprint = companyData.carbonFootprint || 0.5;
    const energyEfficiency = companyData.energyEfficiency || 0.7;
    
    if (carbonFootprint > 0.8 || energyEfficiency < 0.5) return { score: 0.7, risk: 'High', reason: 'Poor environmental performance' };
    if (carbonFootprint > 0.6 || energyEfficiency < 0.7) return { score: 0.5, risk: 'Medium', reason: 'Moderate environmental concerns' };
    return { score: 0.2, risk: 'Low', reason: 'Good environmental performance' };
  }

  assessSocialFactors(companyData) {
    const employeeSatisfaction = companyData.employeeSatisfaction || 0.7;
    const diversityScore = companyData.diversityScore || 0.6;
    
    if (employeeSatisfaction < 0.5 || diversityScore < 0.4) return { score: 0.6, risk: 'High', reason: 'Poor social performance' };
    if (employeeSatisfaction < 0.7 || diversityScore < 0.6) return { score: 0.4, risk: 'Medium', reason: 'Moderate social concerns' };
    return { score: 0.2, risk: 'Low', reason: 'Good social performance' };
  }

  assessGovernanceFactors(companyData) {
    const boardIndependence = companyData.boardIndependence || 0.7;
    const executiveCompensation = companyData.executiveCompensation || 0.6;
    
    if (boardIndependence < 0.6 || executiveCompensation < 0.5) return { score: 0.6, risk: 'High', reason: 'Poor governance practices' };
    if (boardIndependence < 0.8 || executiveCompensation < 0.7) return { score: 0.4, risk: 'Medium', reason: 'Moderate governance concerns' };
    return { score: 0.2, risk: 'Low', reason: 'Good governance practices' };
  }

  // Utility methods
  calculateFactorScore(factors) {
    const scores = Object.values(factors).map(f => f.score);
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  scoreToRating(score) {
    if (score >= 0.8) return 'High Risk';
    if (score >= 0.6) return 'Medium-High Risk';
    if (score >= 0.4) return 'Medium Risk';
    if (score >= 0.2) return 'Low-Medium Risk';
    return 'Low Risk';
  }

  calculateRiskRating(compositeScore) {
    if (compositeScore >= 0.8) return { rating: 'D', description: 'Very High Risk', color: '#dc2626' };
    if (compositeScore >= 0.6) return { rating: 'C', description: 'High Risk', color: '#ea580c' };
    if (compositeScore >= 0.4) return { rating: 'B', description: 'Medium Risk', color: '#d97706' };
    if (compositeScore >= 0.2) return { rating: 'A-', description: 'Low-Medium Risk', color: '#65a30d' };
    return { rating: 'A+', description: 'Low Risk', color: '#16a34a' };
  }

  applyStressFactors(companyData, stressFactors) {
    return {
      ...companyData,
      revenue: (companyData.revenue || 0) * (1 + stressFactors.revenueDecline),
      adjustedEBITDA: (companyData.adjustedEBITDA || 0) * (1 + stressFactors.revenueDecline + stressFactors.marginCompression),
      ebitdaMultiple: (companyData.ebitdaMultiple || 0) * (1 + stressFactors.multipleContraction)
    };
  }

  calculateBaseValuation(companyData) {
    return (companyData.adjustedEBITDA || 0) * (companyData.ebitdaMultiple || 0);
  }

  calculateKeyMetrics(companyData) {
    return {
      revenue: companyData.revenue || 0,
      adjustedEBITDA: companyData.adjustedEBITDA || 0,
      ebitdaMargin: ((companyData.adjustedEBITDA || 0) / (companyData.revenue || 1)) * 100,
      debtToEbitda: (companyData.totalDebt || 0) / (companyData.adjustedEBITDA || 1),
      interestCoverage: (companyData.adjustedEBITDA || 0) / (companyData.interestExpense || 1)
    };
  }

  generateRiskRecommendations(riskFactors, compositeScore) {
    const recommendations = [];
    
    if (compositeScore > 0.6) {
      recommendations.push('Consider additional due diligence and risk mitigation measures');
      recommendations.push('Negotiate stronger representations and warranties');
      recommendations.push('Implement enhanced monitoring and reporting requirements');
    }

    if (riskFactors.financial.score > 0.6) {
      recommendations.push('Strengthen balance sheet through debt reduction or equity injection');
      recommendations.push('Implement cash flow monitoring and covenant compliance systems');
    }

    if (riskFactors.operational.score > 0.6) {
      recommendations.push('Develop management succession planning');
      recommendations.push('Diversify supplier base and customer relationships');
    }

    return recommendations;
  }

  suggestMitigationStrategies(riskFactors) {
    const strategies = {};

    Object.entries(riskFactors).forEach(([category, assessment]) => {
      if (assessment.score > 0.5) {
        strategies[category] = this.getCategoryMitigationStrategies(category, assessment);
      }
    });

    return strategies;
  }

  getCategoryMitigationStrategies(category, assessment) {
    const strategiesMap = {
      market: [
        'Diversify product/service offerings',
        'Expand into new geographic markets',
        'Develop strategic partnerships',
        'Invest in innovation and R&D'
      ],
      operational: [
        'Implement robust operational controls',
        'Develop key person succession plans',
        'Diversify supplier relationships',
        'Invest in technology and automation'
      ],
      financial: [
        'Improve working capital management',
        'Reduce leverage through debt paydown',
        'Enhance cash flow forecasting',
        'Negotiate flexible debt covenants'
      ],
      regulatory: [
        'Enhance compliance monitoring systems',
        'Maintain regulatory capital buffers',
        'Develop government relations capabilities',
        'Implement environmental management systems'
      ]
    };

    return strategiesMap[category] || [];
  }

  // Additional missing utility methods
  identifyMarketRisks(factors) {
    const risks = [];
    Object.entries(factors).forEach(([factor, assessment]) => {
      if (assessment.score > 0.6) {
        risks.push(`${factor}: ${assessment.reason}`);
      }
    });
    return risks;
  }

  identifyOperationalRisks(factors) {
    const risks = [];
    Object.entries(factors).forEach(([factor, assessment]) => {
      if (assessment.score > 0.6) {
        risks.push(`${factor}: ${assessment.reason}`);
      }
    });
    return risks;
  }

  identifyFinancialRisks(factors) {
    const risks = [];
    Object.entries(factors).forEach(([factor, assessment]) => {
      if (assessment.score > 0.6) {
        risks.push(`${factor}: ${assessment.reason}`);
      }
    });
    return risks;
  }

  identifyRegulatoryRisks(factors, industryContext) {
    const risks = [];
    Object.entries(factors).forEach(([factor, assessment]) => {
      if (assessment.score > 0.6) {
        risks.push(`${factor}: ${assessment.reason}`);
      }
    });
    return risks;
  }

  calculateRevenueVolatility(companyData) {
    return companyData.revenueVolatility || 0.15;
  }

  analyzeMarketShareTrend(companyData) {
    const marketShare = companyData.marketShare || 0;
    const marketShareGrowth = companyData.marketShareGrowth || 0;
    return { current: marketShare, trend: marketShareGrowth };
  }

  assessPricingPower(companyData) {
    const grossMargin = (companyData.grossProfit || 0) / (companyData.revenue || 1);
    if (grossMargin > 0.4) return 'High';
    if (grossMargin > 0.25) return 'Medium';
    return 'Low';
  }

  calculateOperatingLeverage(companyData) {
    const fixedCosts = companyData.fixedCosts || 0;
    const variableCosts = companyData.variableCosts || 0;
    const totalCosts = fixedCosts + variableCosts;
    return totalCosts > 0 ? fixedCosts / totalCosts : 0;
  }

  assessMarginStability(companyData) {
    const ebitdaMargin = (companyData.adjustedEBITDA || 0) / (companyData.revenue || 1);
    const marginVolatility = companyData.marginVolatility || 0.1;
    
    if (ebitdaMargin > 0.2 && marginVolatility < 0.05) return 'High';
    if (ebitdaMargin > 0.15 && marginVolatility < 0.1) return 'Medium';
    return 'Low';
  }

  assessCapexRequirements(companyData) {
    const capexToRevenue = (companyData.capitalExpenditure || 0) / (companyData.revenue || 1);
    if (capexToRevenue > 0.15) return 'High';
    if (capexToRevenue > 0.08) return 'Medium';
    return 'Low';
  }

  calculateDebtCapacity(companyData) {
    const ebitda = companyData.adjustedEBITDA || 0;
    const currentDebt = companyData.totalDebt || 0;
    const maxDebtToEbitda = 4.0; // Conservative assumption
    return Math.max(0, (ebitda * maxDebtToEbitda) - currentDebt);
  }

  calculateInterestCoverage(companyData) {
    const ebitda = companyData.adjustedEBITDA || 0;
    const interestExpense = companyData.interestExpense || 1;
    return ebitda / interestExpense;
  }

  calculateCashConversionCycle(companyData) {
    const inventoryDays = companyData.inventoryDays || 60;
    const receivablesDays = companyData.receivablesDays || 30;
    const payablesDays = companyData.payablesDays || 45;
    return inventoryDays + receivablesDays - payablesDays;
  }

  estimateComplianceCosts(companyData, industryContext) {
    const revenue = companyData.revenue || 0;
    const industryComplianceRate = industryContext.complianceCostRate || 0.02;
    return revenue * industryComplianceRate;
  }

  assessRegulatoryCapital(companyData) {
    const regulatoryCapital = companyData.regulatoryCapital || 0;
    const requiredCapital = companyData.requiredRegulatoryCapital || 0;
    return requiredCapital > 0 ? regulatoryCapital / requiredCapital : 1;
  }

  assessLitigationProvisions(companyData) {
    return companyData.litigationProvisions || 0;
  }

  assessReputationalRisk(companyData) {
    const reputationScore = companyData.reputationScore || 0.7;
    if (reputationScore < 0.5) return 'High';
    if (reputationScore < 0.7) return 'Medium';
    return 'Low';
  }

  assessStakeholderRisk(companyData) {
    const stakeholderSatisfaction = companyData.stakeholderSatisfaction || 0.7;
    if (stakeholderSatisfaction < 0.5) return 'High';
    if (stakeholderSatisfaction < 0.7) return 'Medium';
    return 'Low';
  }

  calculateSustainabilityMetrics(companyData) {
    return {
      carbonFootprint: companyData.carbonFootprint || 0.5,
      energyEfficiency: companyData.energyEfficiency || 0.7,
      wasteReduction: companyData.wasteReduction || 0.6
    };
  }

  calculateBreakevenMetrics(stressedData) {
    const fixedCosts = stressedData.fixedCosts || 0;
    const contributionMargin = 1 - ((stressedData.variableCosts || 0) / (stressedData.revenue || 1));
    return contributionMargin > 0 ? fixedCosts / contributionMargin : 0;
  }

  estimateRecoveryTime(stressFactors) {
    const severity = Math.abs(stressFactors.revenueDecline || 0);
    if (severity > 0.3) return '3-5 years';
    if (severity > 0.2) return '2-3 years';
    return '1-2 years';
  }

  calculateKeyMetrics(companyData) {
    return {
      revenue: companyData.revenue || 0,
      adjustedEBITDA: companyData.adjustedEBITDA || 0,
      ebitdaMargin: ((companyData.adjustedEBITDA || 0) / (companyData.revenue || 1)) * 100,
      debtToEbitda: (companyData.totalDebt || 0) / (companyData.adjustedEBITDA || 1),
      interestCoverage: (companyData.adjustedEBITDA || 0) / (companyData.interestExpense || 1)
    };
  }

  suggestStressMitigation(scenarioName, impact) {
    const mitigations = {
      mild: ['Optimize operational efficiency', 'Strengthen customer relationships'],
      moderate: ['Implement cost reduction initiatives', 'Diversify revenue streams'],
      severe: ['Consider restructuring options', 'Explore strategic alternatives']
    };
    return mitigations[scenarioName] || [];
  }

  summarizeStressResults(stressResults) {
    const scenarios = Object.keys(stressResults);
    const avgValuationChange = scenarios.reduce((sum, scenario) => 
      sum + stressResults[scenario].impact.valuationChangePercent, 0) / scenarios.length;
    
    return {
      averageValuationImpact: avgValuationChange,
      worstCaseScenario: scenarios.reduce((worst, scenario) => 
        stressResults[scenario].impact.valuationChangePercent < stressResults[worst].impact.valuationChangePercent ? scenario : worst),
      bestCaseScenario: scenarios.reduce((best, scenario) => 
        stressResults[scenario].impact.valuationChangePercent > stressResults[best].impact.valuationChangePercent ? scenario : best)
    };
  }

  generateStressRecommendations(stressResults) {
    const recommendations = [];
    const avgImpact = this.summarizeStressResults(stressResults).averageValuationImpact;
    
    if (avgImpact < -30) {
      recommendations.push('Consider significant risk mitigation strategies');
      recommendations.push('Evaluate alternative transaction structures');
    } else if (avgImpact < -15) {
      recommendations.push('Implement moderate risk mitigation measures');
      recommendations.push('Strengthen due diligence focus areas');
    } else {
      recommendations.push('Monitor key risk indicators');
      recommendations.push('Maintain current risk management practices');
    }
    
    return recommendations;
  }

  calculateCreditRating(creditMetrics) {
    const { totalDebtToEBITDA, interestCoverage, currentRatio } = creditMetrics;
    
    if (totalDebtToEBITDA < 2 && interestCoverage > 5 && currentRatio > 1.5) return 'A';
    if (totalDebtToEBITDA < 3 && interestCoverage > 3 && currentRatio > 1.2) return 'BBB';
    if (totalDebtToEBITDA < 4 && interestCoverage > 2 && currentRatio > 1.0) return 'BB';
    if (totalDebtToEBITDA < 5 && interestCoverage > 1.5) return 'B';
    return 'CCC';
  }

  calculateMaxDebtCapacity(companyData) {
    const ebitda = companyData.adjustedEBITDA || 0;
    const maxDebtToEbitda = 4.0;
    return ebitda * maxDebtToEbitda;
  }

  analyzeCovariants(companyData, creditMetrics) {
    return {
      debtToEbitda: creditMetrics.totalDebtToEBITDA < 4,
      interestCoverage: creditMetrics.interestCoverage > 2,
      currentRatio: creditMetrics.currentRatio > 1.0
    };
  }

  generateCreditRecommendations(creditRating, creditMetrics) {
    const recommendations = [];
    
    if (creditRating === 'CCC' || creditRating === 'B') {
      recommendations.push('Consider debt restructuring or equity injection');
      recommendations.push('Implement strict cash flow monitoring');
    } else if (creditRating === 'BB') {
      recommendations.push('Monitor leverage ratios closely');
      recommendations.push('Maintain adequate liquidity buffers');
    } else {
      recommendations.push('Maintain current capital structure');
      recommendations.push('Continue prudent financial management');
    }
    
    return recommendations;
  }

  identifyWarningSignals(creditMetrics) {
    const warnings = [];
    
    if (creditMetrics.totalDebtToEBITDA > 4) warnings.push('High leverage ratio');
    if (creditMetrics.interestCoverage < 2) warnings.push('Low interest coverage');
    if (creditMetrics.currentRatio < 1.0) warnings.push('Poor liquidity position');
    
    return warnings;
  }
}

// Export the main class and utility functions
export default RiskAssessmentEngine;