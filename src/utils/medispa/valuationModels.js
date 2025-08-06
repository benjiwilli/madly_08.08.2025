/**
 * MadLab Medispa Valuation Engine
 * Phase 4: Comprehensive medispa-specific valuation models
 * Created: 2025-08-05
 */

import { medispaFinancialModels } from './financialModels';

export class MedispaValuationEngine {
  constructor() {
    this.industryMultiples = this.initializeIndustryMultiples();
    this.riskFactors = this.initializeRiskFactors();
    this.discountRates = this.initializeDiscountRates();
  }

  /**
   * Comprehensive medispa valuation using multiple methodologies
   * @param {Object} medispaData - Complete medispa financial and operational data
   * @param {Object} assumptions - Valuation assumptions and parameters
   * @returns {Object} Multi-method valuation results
   */
  async performComprehensiveValuation(medispaData, assumptions = {}) {
    try {
      const valuationResults = {
        companyId: medispaData.id,
        companyName: medispaData.name,
        valuationDate: new Date().toISOString(),
        methodologies: {},
        summary: {},
        sensitivity: {},
        recommendations: []
      };

      // Perform multiple valuation methodologies
      const [dcfValuation, multiplesValuation, assetValuation, sumOfPartsValuation] = await Promise.all([
        this.performDCFValuation(medispaData, assumptions),
        this.performMultiplesValuation(medispaData, assumptions),
        this.performAssetBasedValuation(medispaData, assumptions),
        this.performSumOfPartsValuation(medispaData, assumptions)
      ]);

      valuationResults.methodologies = {
        dcf: dcfValuation,
        multiples: multiplesValuation,
        assetBased: assetValuation,
        sumOfParts: sumOfPartsValuation
      };

      // Calculate valuation summary
      valuationResults.summary = this.calculateValuationSummary(valuationResults.methodologies);
      
      // Perform sensitivity analysis
      valuationResults.sensitivity = await this.performSensitivityAnalysis(medispaData, assumptions);
      
      // Generate recommendations
      valuationResults.recommendations = this.generateValuationRecommendations(valuationResults);

      return valuationResults;
    } catch (error) {
      console.error('Comprehensive valuation failed:', error);
      throw new Error(`Valuation analysis failed: ${error.message}`);
    }
  }

  /**
   * DCF Valuation with medispa-specific adjustments
   * @private
   */
  async performDCFValuation(medispaData, assumptions) {
    const projectionYears = assumptions.projectionYears || 5;
    const terminalGrowthRate = assumptions.terminalGrowthRate || 0.025;
    const wacc = this.calculateMedispaWACC(medispaData, assumptions);

    // Build financial projections
    const projections = this.buildFinancialProjections(medispaData, projectionYears, assumptions);
    
    // Calculate free cash flows
    const freeCashFlows = projections.map(year => this.calculateFreeCashFlow(year));
    
    // Calculate terminal value
    const terminalYear = projections[projections.length - 1];
    const terminalFCF = this.calculateFreeCashFlow(terminalYear) * (1 + terminalGrowthRate);
    const terminalValue = terminalFCF / (wacc - terminalGrowthRate);
    
    // Discount cash flows
    const presentValues = freeCashFlows.map((fcf, index) => fcf / Math.pow(1 + wacc, index + 1));
    const presentValueTerminal = terminalValue / Math.pow(1 + wacc, projectionYears);
    
    const enterpriseValue = presentValues.reduce((sum, pv) => sum + pv, 0) + presentValueTerminal;
    const equityValue = enterpriseValue - (medispaData.netDebt || 0);

    return {
      method: 'DCF',
      enterpriseValue,
      equityValue,
      wacc,
      terminalGrowthRate,
      terminalValue,
      projections,
      freeCashFlows,
      presentValues,
      assumptions: {
        projectionYears,
        terminalGrowthRate,
        wacc,
        revenueGrowthRates: projections.map(p => p.revenueGrowthRate),
        ebitdaMargins: projections.map(p => p.ebitdaMargin)
      }
    };
  }

  /**
   * Trading and transaction multiples valuation
   * @private
   */
  async performMultiplesValuation(medispaData, assumptions) {
    const currentMetrics = this.calculateCurrentMetrics(medispaData);
    const multiples = this.getApplicableMultiples(medispaData);
    
    const valuationRanges = {
      revenueMultiples: {
        low: currentMetrics.ttmRevenue * multiples.revenue.low,
        mid: currentMetrics.ttmRevenue * multiples.revenue.mid,
        high: currentMetrics.ttmRevenue * multiples.revenue.high
      },
      ebitdaMultiples: {
        low: currentMetrics.ttmEbitda * multiples.ebitda.low,
        mid: currentMetrics.ttmEbitda * multiples.ebitda.mid,
        high: currentMetrics.ttmEbitda * multiples.ebitda.high
      },
      patientMultiples: {
        low: currentMetrics.uniquePatients * multiples.perPatient.low,
        mid: currentMetrics.uniquePatients * multiples.perPatient.mid,
        high: currentMetrics.uniquePatients * multiples.perPatient.high
      }
    };

    // Calculate implied enterprise values
    const impliedValues = {
      revenue: {
        low: valuationRanges.revenueMultiples.low,
        mid: valuationRanges.revenueMultiples.mid,
        high: valuationRanges.revenueMultiples.high
      },
      ebitda: {
        low: valuationRanges.ebitdaMultiples.low,
        mid: valuationRanges.ebitdaMultiples.mid,
        high: valuationRanges.ebitdaMultiples.high
      },
      patient: {
        low: valuationRanges.patientMultiples.low,
        mid: valuationRanges.patientMultiples.mid,
        high: valuationRanges.patientMultiples.high
      }
    };

    // Calculate weighted average (EBITDA multiple typically gets highest weight)
    const weights = { ebitda: 0.5, revenue: 0.3, patient: 0.2 };
    const weightedValuation = {
      low: (impliedValues.ebitda.low * weights.ebitda) + 
           (impliedValues.revenue.low * weights.revenue) + 
           (impliedValues.patient.low * weights.patient),
      mid: (impliedValues.ebitda.mid * weights.ebitda) + 
           (impliedValues.revenue.mid * weights.revenue) + 
           (impliedValues.patient.mid * weights.patient),
      high: (impliedValues.ebitda.high * weights.ebitda) + 
            (impliedValues.revenue.high * weights.revenue) + 
            (impliedValues.patient.high * weights.patient)
    };

    return {
      method: 'Trading & Transaction Multiples',
      enterpriseValue: weightedValuation.mid,
      equityValue: weightedValuation.mid - (medispaData.netDebt || 0),
      valuationRanges: {
        low: weightedValuation.low,
        mid: weightedValuation.mid,
        high: weightedValuation.high
      },
      multiples,
      impliedValues,
      currentMetrics,
      weights
    };
  }

  /**
   * Asset-based valuation for medispas
   * @private
   */
  async performAssetBasedValuation(medispaData, assumptions) {
    const assets = {
      equipment: this.valueMedicalEquipment(medispaData),
      realEstate: this.valueRealEstate(medispaData),
      intangibleAssets: this.valueIntangibleAssets(medispaData),
      workingCapital: medispaData.workingCapital || 0,
      cash: medispaData.cash || 0
    };

    const liabilities = {
      debt: medispaData.totalDebt || 0,
      currentLiabilities: medispaData.currentLiabilities || 0,
      contingentLiabilities: this.estimateContingentLiabilities(medispaData)
    };

    const totalAssets = Object.values(assets).reduce((sum, value) => sum + value, 0);
    const totalLiabilities = Object.values(liabilities).reduce((sum, value) => sum + value, 0);
    const netAssetValue = totalAssets - totalLiabilities;

    return {
      method: 'Asset-Based Valuation',
      enterpriseValue: totalAssets - assets.cash,
      equityValue: netAssetValue,
      assets,
      liabilities,
      totalAssets,
      totalLiabilities,
      netAssetValue
    };
  }

  /**
   * Sum-of-parts valuation for multi-location medispas
   * @private
   */
  async performSumOfPartsValuation(medispaData, assumptions) {
    const locations = medispaData.locations || [];
    const locationValuations = [];
    let totalValue = 0;

    for (const location of locations) {
      const locationData = {
        ...location,
        marketData: medispaData.marketData?.find(m => m.locationId === location.id)
      };

      const locationValuation = await this.valueIndividualLocation(locationData, assumptions);
      locationValuations.push(locationValuation);
      totalValue += locationValuation.equityValue;
    }

    // Add corporate-level adjustments
    const corporateAdjustments = {
      managementPremium: totalValue * (assumptions.managementPremium || 0.1),
      synergies: this.calculateSynergies(medispaData),
      corporateCosts: -(medispaData.corporateCosts || 0) * 5, // 5x multiple for corporate costs
      scalePremium: locations.length > 3 ? totalValue * 0.05 : 0
    };

    const adjustedValue = totalValue + Object.values(corporateAdjustments).reduce((sum, adj) => sum + adj, 0);

    return {
      method: 'Sum-of-Parts',
      enterpriseValue: adjustedValue,
      equityValue: adjustedValue - (medispaData.netDebt || 0),
      locationValuations,
      totalLocationValue: totalValue,
      corporateAdjustments,
      adjustedValue
    };
  }

  /**
   * Build detailed financial projections
   * @private
   */
  buildFinancialProjections(medispaData, years, assumptions) {
    const projections = [];
    const baseRevenue = medispaData.ttmRevenue || 0;
    const baseEbitda = medispaData.ttmEbitda || 0;
    const baseEbitdaMargin = baseRevenue > 0 ? baseEbitda / baseRevenue : 0.25;

    for (let year = 1; year <= years; year++) {
      const yearAssumptions = assumptions.yearlyAssumptions?.[year] || {};
      
      // Revenue growth with market maturity curve
      const baseGrowthRate = assumptions.baseGrowthRate || 0.12;
      const maturityAdjustment = Math.pow(0.9, year - 1); // Diminishing growth
      const revenueGrowthRate = baseGrowthRate * maturityAdjustment + (yearAssumptions.revenueGrowthAdjustment || 0);
      
      const projectedRevenue = year === 1 ? 
        baseRevenue * (1 + revenueGrowthRate) :
        projections[year - 2].revenue * (1 + revenueGrowthRate);

      // EBITDA margin expansion/compression
      const marginImprovement = assumptions.marginImprovement || 0.01; // 1% annual improvement
      const ebitdaMargin = Math.min(baseEbitdaMargin + (marginImprovement * year), 0.35); // Cap at 35%
      
      const projectedEbitda = projectedRevenue * ebitdaMargin;
      
      // Other projections
      const depreciation = projectedRevenue * (assumptions.depreciationRate || 0.03);
      const capex = projectedRevenue * (assumptions.capexRate || 0.02);
      const workingCapitalChange = (projectedRevenue - (year === 1 ? baseRevenue : projections[year - 2].revenue)) * 
                                   (assumptions.workingCapitalRate || 0.05);

      projections.push({
        year,
        revenue: projectedRevenue,
        revenueGrowthRate,
        ebitda: projectedEbitda,
        ebitdaMargin,
        depreciation,
        ebit: projectedEbitda - depreciation,
        capex,
        workingCapitalChange,
        nopat: (projectedEbitda - depreciation) * (1 - (assumptions.taxRate || 0.25))
      });
    }

    return projections;
  }

  /**
   * Calculate free cash flow for a given year
   * @private
   */
  calculateFreeCashFlow(yearData) {
    return yearData.nopat + yearData.depreciation - yearData.capex - yearData.workingCapitalChange;
  }

  /**
   * Calculate medispa-specific WACC
   * @private
   */
  calculateMedispaWACC(medispaData, assumptions) {
    const riskFreeRate = assumptions.riskFreeRate || 0.045; // 4.5%
    const marketRiskPremium = assumptions.marketRiskPremium || 0.065; // 6.5%
    const beta = this.calculateMedispaBeta(medispaData);
    const costOfDebt = assumptions.costOfDebt || 0.08; // 8%
    const taxRate = assumptions.taxRate || 0.25;
    
    const marketValue = medispaData.marketValue || medispaData.ttmRevenue * 5; // Estimate if not provided
    const debtValue = medispaData.totalDebt || 0;
    const equityValue = marketValue - debtValue;
    
    const weightOfEquity = equityValue / marketValue;
    const weightOfDebt = debtValue / marketValue;
    
    const costOfEquity = riskFreeRate + beta * marketRiskPremium;
    const wacc = (weightOfEquity * costOfEquity) + (weightOfDebt * costOfDebt * (1 - taxRate));
    
    return wacc;
  }

  /**
   * Calculate medispa-specific beta
   * @private
   */
  calculateMedispaBeta(medispaData) {
    let baseBeta = 1.2; // Healthcare services industry average
    
    // Size adjustment
    const revenue = medispaData.ttmRevenue || 0;
    if (revenue < 5000000) baseBeta += 0.3; // Small company premium
    else if (revenue > 50000000) baseBeta -= 0.2; // Large company discount
    
    // Business model adjustment
    if (medispaData.medispaType === 'franchise') baseBeta -= 0.1; // Franchise stability
    if (medispaData.locationsCount > 5) baseBeta -= 0.1; // Multi-location diversification
    
    // Market quality adjustment
    const avgIncomeLevel = medispaData.marketData?.averageIncome || 60000;
    if (avgIncomeLevel > 80000) baseBeta -= 0.1; // High-income market stability
    
    return Math.max(baseBeta, 0.8); // Floor at 0.8
  }

  /**
   * Get applicable industry multiples
   * @private
   */
  getApplicableMultiples(medispaData) {
    const baseMultiples = this.industryMultiples.medispa;
    
    // Adjust multiples based on company characteristics
    const adjustments = this.calculateMultipleAdjustments(medispaData);
    
    return {
      revenue: {
        low: baseMultiples.revenue.low * adjustments.revenue,
        mid: baseMultiples.revenue.mid * adjustments.revenue,
        high: baseMultiples.revenue.high * adjustments.revenue
      },
      ebitda: {
        low: baseMultiples.ebitda.low * adjustments.ebitda,
        mid: baseMultiples.ebitda.mid * adjustments.ebitda,
        high: baseMultiples.ebitda.high * adjustments.ebitda
      },
      perPatient: {
        low: baseMultiples.perPatient.low * adjustments.perPatient,
        mid: baseMultiples.perPatient.mid * adjustments.perPatient,
        high: baseMultiples.perPatient.high * adjustments.perPatient
      }
    };
  }

  /**
   * Calculate adjustments to base multiples
   * @private
   */
  calculateMultipleAdjustments(medispaData) {
    let revenueAdj = 1.0;
    let ebitdaAdj = 1.0;
    let patientAdj = 1.0;

    // Growth rate adjustments
    const growthRate = medispaData.revenueGrowthRate || 0;
    const growthPremium = Math.min(growthRate * 2, 0.3); // Cap at 30% premium
    revenueAdj += growthPremium;
    ebitdaAdj += growthPremium;

    // Profitability adjustments
    const ebitdaMargin = medispaData.ebitdaMargin || 0;
    if (ebitdaMargin > 0.3) ebitdaAdj += 0.2; // High margin premium
    else if (ebitdaMargin < 0.2) ebitdaAdj -= 0.2; // Low margin discount

    // Scale adjustments
    const locationCount = medispaData.locationsCount || 1;
    if (locationCount > 5) {
      revenueAdj += 0.1;
      ebitdaAdj += 0.15;
    } else if (locationCount === 1) {
      revenueAdj -= 0.1;
      ebitdaAdj -= 0.1;
    }

    // Market quality adjustments
    const marketQuality = medispaData.marketQuality || 'average';
    if (marketQuality === 'premium') {
      revenueAdj += 0.15;
      ebitdaAdj += 0.2;
      patientAdj += 0.25;
    }

    // Franchise premium
    if (medispaData.medispaType === 'franchise') {
      revenueAdj += 0.1;
      ebitdaAdj += 0.15;
    }

    return {
      revenue: Math.max(revenueAdj, 0.7), // Floor adjustments
      ebitda: Math.max(ebitdaAdj, 0.7),
      perPatient: Math.max(patientAdj, 0.8)
    };
  }

  /**
   * Perform sensitivity analysis
   * @private
   */
  async performSensitivityAnalysis(medispaData, assumptions) {
    const baseValuation = await this.performDCFValuation(medispaData, assumptions);
    const sensitivities = {};

    // Key sensitivity variables
    const variables = {
      revenueGrowth: [-0.02, -0.01, 0, 0.01, 0.02],
      ebitdaMargin: [-0.02, -0.01, 0, 0.01, 0.02],
      terminalGrowth: [-0.005, -0.0025, 0, 0.0025, 0.005],
      wacc: [-0.005, -0.0025, 0, 0.0025, 0.005]
    };

    for (const [variable, adjustments] of Object.entries(variables)) {
      sensitivities[variable] = {};
      
      for (const adjustment of adjustments) {
        const adjustedAssumptions = { ...assumptions };
        
        switch (variable) {
          case 'revenueGrowth':
            adjustedAssumptions.baseGrowthRate = (assumptions.baseGrowthRate || 0.12) + adjustment;
            break;
          case 'ebitdaMargin':
            adjustedAssumptions.marginImprovement = (assumptions.marginImprovement || 0.01) + adjustment;
            break;
          case 'terminalGrowth':
            adjustedAssumptions.terminalGrowthRate = (assumptions.terminalGrowthRate || 0.025) + adjustment;
            break;
          case 'wacc':
            adjustedAssumptions.waccAdjustment = adjustment;
            break;
        }

        try {
          const sensitivityValuation = await this.performDCFValuation(medispaData, adjustedAssumptions);
          const changePercent = (sensitivityValuation.equityValue - baseValuation.equityValue) / baseValuation.equityValue;
          
          sensitivities[variable][adjustment] = {
            equityValue: sensitivityValuation.equityValue,
            changePercent,
            adjustment
          };
        } catch (error) {
          console.warn(`Sensitivity analysis failed for ${variable} with adjustment ${adjustment}:`, error);
        }
      }
    }

    return {
      baseEquityValue: baseValuation.equityValue,
      sensitivities,
      mostSensitiveFactors: this.identifyMostSensitiveFactors(sensitivities)
    };
  }

  /**
   * Generate valuation recommendations
   * @private
   */
  generateValuationRecommendations(valuationResults) {
    const recommendations = [];
    const methods = valuationResults.methodologies;
    const values = Object.values(methods).map(m => m.equityValue);
    const avgValue = values.reduce((sum, val) => sum + val, 0) / values.length;
    const valueRange = Math.max(...values) - Math.min(...values);
    const rangePercent = valueRange / avgValue;

    // Value range analysis
    if (rangePercent > 0.3) {
      recommendations.push({
        type: 'caution',
        message: 'Wide valuation range suggests high uncertainty',
        detail: `${(rangePercent * 100).toFixed(0)}% spread between methodologies`
      });
    }

    // Method-specific recommendations
    if (methods.dcf.equityValue > avgValue * 1.2) {
      recommendations.push({
        type: 'insight',
        message: 'DCF suggests strong growth prospects',
        detail: 'Consider validating growth assumptions with market analysis'
      });
    }

    if (methods.multiples.equityValue < avgValue * 0.8) {
      recommendations.push({
        type: 'opportunity',
        message: 'Trading below industry multiples',
        detail: 'Potential value creation through operational improvements'
      });
    }

    // Add investment thesis recommendations
    recommendations.push(...this.generateInvestmentThesis(valuationResults));

    return recommendations;
  }

  // Helper methods for detailed calculations

  calculateCurrentMetrics(medispaData) {
    return {
      ttmRevenue: medispaData.ttmRevenue || 0,
      ttmEbitda: medispaData.ttmEbitda || 0,
      uniquePatients: medispaData.uniquePatients || 0,
      averageTicketSize: medispaData.averageTicketSize || 0,
      treatmentRooms: medispaData.treatmentRooms || 0,
      locationsCount: medispaData.locationsCount || 1
    };
  }

  valueMedicalEquipment(medispaData) {
    const equipmentValue = medispaData.equipmentValue || 0;
    const equipmentAge = medispaData.averageEquipmentAge || 3;
    const depreciationRate = 0.15; // 15% annual depreciation
    
    return equipmentValue * Math.pow(1 - depreciationRate, equipmentAge);
  }

  valueRealEstate(medispaData) {
    if (medispaData.ownedRealEstate) {
      return medispaData.realEstateValue || 0;
    }
    return 0; // Leased properties have no asset value
  }

  valueIntangibleAssets(medispaData) {
    const revenue = medispaData.ttmRevenue || 0;
    const brandValue = revenue * 0.1; // 10% of revenue for brand value
    const customerRelationships = (medispaData.uniquePatients || 0) * 200; // $200 per patient
    const licenses = medispaData.licenseValue || 50000;
    
    return brandValue + customerRelationships + licenses;
  }

  estimateContingentLiabilities(medispaData) {
    const revenue = medispaData.ttmRevenue || 0;
    return revenue * 0.02; // 2% of revenue for potential liabilities
  }

  async valueIndividualLocation(locationData, assumptions) {
    const locationRevenue = locationData.revenue || 0;
    const locationEbitda = locationData.ebitda || locationRevenue * 0.25;
    const applicableMultiple = this.getLocationMultiple(locationData);
    
    return {
      locationId: locationData.id,
      method: 'EBITDA Multiple',
      equityValue: locationEbitda * applicableMultiple,
      metrics: {
        revenue: locationRevenue,
        ebitda: locationEbitda,
        multiple: applicableMultiple
      }
    };
  }

  getLocationMultiple(locationData) {
    let baseMultiple = 5.0;
    
    // Market quality adjustment
    const marketIncome = locationData.marketData?.medianIncome || 60000;
    if (marketIncome > 80000) baseMultiple += 1.0;
    else if (marketIncome < 50000) baseMultiple -= 0.5;
    
    // Competition adjustment
    const competitionDensity = locationData.marketData?.competitionDensity || 5;
    if (competitionDensity < 3) baseMultiple += 0.5;
    else if (competitionDensity > 8) baseMultiple -= 0.5;
    
    return Math.max(baseMultiple, 3.0);
  }

  calculateSynergies(medispaData) {
    const revenue = medispaData.ttmRevenue || 0;
    const locationCount = medispaData.locationsCount || 1;
    
    if (locationCount > 1) {
      const operationalSynergies = revenue * 0.03; // 3% operational synergies
      const purchasingSynergies = revenue * 0.02; // 2% purchasing synergies
      return operationalSynergies + purchasingSynergies;
    }
    
    return 0;
  }

  calculateValuationSummary(methodologies) {
    const values = Object.values(methodologies).map(m => m.equityValue);
    const weights = { dcf: 0.4, multiples: 0.35, assetBased: 0.1, sumOfParts: 0.15 };
    
    const weightedAverage = 
      (methodologies.dcf.equityValue * weights.dcf) +
      (methodologies.multiples.equityValue * weights.multiples) +
      (methodologies.assetBased.equityValue * weights.assetBased) +
      (methodologies.sumOfParts.equityValue * weights.sumOfParts);

    return {
      weightedAverage,
      simple_average: values.reduce((sum, val) => sum + val, 0) / values.length,
      minimum: Math.min(...values),
      maximum: Math.max(...values),
      range: Math.max(...values) - Math.min(...values),
      standardDeviation: this.calculateStandardDeviation(values),
      weights
    };
  }

  identifyMostSensitiveFactors(sensitivities) {
    const factorSensitivity = {};
    
    for (const [factor, scenarios] of Object.entries(sensitivities)) {
      const changes = Object.values(scenarios).map(s => Math.abs(s.changePercent));
      factorSensitivity[factor] = Math.max(...changes);
    }
    
    return Object.entries(factorSensitivity)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([factor, sensitivity]) => ({ factor, sensitivity }));
  }

  generateInvestmentThesis(valuationResults) {
    const thesis = [];
    const summary = valuationResults.summary;
    
    if (summary.range / summary.weightedAverage < 0.2) {
      thesis.push({
        type: 'strength',
        message: 'Consistent valuation across methodologies',
        detail: 'Low valuation uncertainty supports investment confidence'
      });
    }
    
    const dcfPremium = (valuationResults.methodologies.dcf.equityValue - summary.weightedAverage) / summary.weightedAverage;
    if (dcfPremium > 0.15) {
      thesis.push({
        type: 'opportunity',
        message: 'Strong intrinsic value from cash flow generation',
        detail: 'DCF premium suggests undervaluation by market multiples'
      });
    }
    
    return thesis;
  }

  calculateStandardDeviation(values) {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    return Math.sqrt(variance);
  }

  // Initialize industry data
  initializeIndustryMultiples() {
    return {
      medispa: {
        revenue: { low: 1.5, mid: 2.2, high: 3.0 },
        ebitda: { low: 4.5, mid: 6.0, high: 8.0 },
        perPatient: { low: 800, mid: 1200, high: 1600 }
      },
      dermatology: {
        revenue: { low: 2.0, mid: 2.8, high: 3.8 },
        ebitda: { low: 6.0, mid: 8.0, high: 10.0 }
      },
      aestheticSurgery: {
        revenue: { low: 1.8, mid: 2.5, high: 3.5 },
        ebitda: { low: 5.0, mid: 7.0, high: 9.0 }
      }
    };
  }

  initializeRiskFactors() {
    return {
      regulatory: { weight: 0.15, impact: 'high' },
      competition: { weight: 0.12, impact: 'medium' },
      keyPersonnel: { weight: 0.10, impact: 'medium' },
      technology: { weight: 0.08, impact: 'low' },
      marketCyclicality: { weight: 0.05, impact: 'low' }
    };
  }

  initializeDiscountRates() {
    return {
      franchise: { min: 0.12, max: 0.16 },
      independent: { min: 0.14, max: 0.18 },
      chain: { min: 0.11, max: 0.15 },
      corporateOwned: { min: 0.10, max: 0.14 }
    };
  }
}

export default MedispaValuationEngine;