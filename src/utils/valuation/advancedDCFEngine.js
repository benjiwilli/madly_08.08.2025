/**
 * Advanced DCF Engine - Institutional Grade
 * Multi-stage growth modeling with sophisticated terminal value optimization
 * 
 * Features:
 * - Multi-stage growth with transition periods
 * - Advanced terminal value methodologies (perpetuity vs exit multiple)
 * - Industry-specific growth rate and margin modeling
 * - Statistical validation and sensitivity analysis
 * - Working capital and capex optimization
 * - Seasonal adjustment capabilities
 */

import { round, makePolicy } from '../../finance/valuation-core/policy.js';

/**
 * Advanced DCF Engine with Multi-Stage Growth Modeling
 */
export class AdvancedDCFEngine {
  constructor(config = {}) {
    this.config = {
      projectionYears: config.projectionYears || 10,
      terminalValueMethod: config.terminalValueMethod || 'perpetuity', // 'perpetuity' or 'exit_multiple'
      growthStages: config.growthStages || [],
      industryBenchmarks: config.industryBenchmarks || {},
      validationEnabled: config.validationEnabled !== false,
      sensitivityAnalysis: config.sensitivityAnalysis !== false,
      ...config
    };
    
    this.validationFramework = new ModelValidationFramework();
    this.terminalValueEngine = new TerminalValueEngine();
    this.sensitivityEngine = new SensitivityAnalysisEngine();
  }

  /**
   * Calculate comprehensive DCF valuation with multi-stage growth
   * @param {Object} inputs - Financial inputs and assumptions
   * @param {number} wacc - Weighted Average Cost of Capital (decimal)
   * @returns {Object} Complete DCF valuation results
   */
  calculateMultiStageDCF(inputs, wacc) {
    const startTime = Date.now();
    
    try {
      // Validate inputs
      this.validateInputs(inputs, wacc);
      
      // Build multi-stage projections
      const projections = this.buildMultiStageProjections(inputs);
      
      // Calculate free cash flows
      const freeCashFlows = this.calculateFreeCashFlows(projections, inputs);
      
      // Calculate terminal value
      const terminalValue = this.terminalValueEngine.calculateTerminalValue(
        projections, 
        freeCashFlows, 
        wacc, 
        this.config.terminalValueMethod,
        inputs
      );
      
      // Calculate present values
      const presentValues = this.calculatePresentValues(freeCashFlows, wacc);
      const terminalValuePV = terminalValue.value / Math.pow(1 + wacc, this.config.projectionYears);
      
      // Calculate enterprise value
      const enterpriseValue = presentValues.reduce((sum, pv) => sum + pv, 0) + terminalValuePV;
      
      // Calculate equity value
      const equityValue = enterpriseValue - (inputs.netDebt || 0);
      
      // Perform validation if enabled
      const validation = this.config.validationEnabled ? 
        this.validationFramework.validateDCF(projections, terminalValue, inputs, wacc) : null;
      
      // Perform sensitivity analysis if enabled
      const sensitivityAnalysis = this.config.sensitivityAnalysis ?
        this.sensitivityEngine.performSensitivityAnalysis(inputs, wacc, enterpriseValue) : null;
      
      const executionTime = Date.now() - startTime;
      
      return {
        enterpriseValue: round(enterpriseValue, 2),
        equityValue: round(Math.max(0, equityValue), 2),
        pvCashFlows: round(presentValues.reduce((sum, pv) => sum + pv, 0), 2),
        terminalValuePV: round(terminalValuePV, 2),
        terminalValue: {
          value: round(terminalValue.value, 2),
          method: terminalValue.method,
          assumptions: terminalValue.assumptions,
          validation: terminalValue.validation
        },
        projections,
        freeCashFlows,
        presentValues,
        validation,
        sensitivityAnalysis,
        wacc,
        executionTimeMs: executionTime,
        methodology: {
          growthStages: this.config.growthStages,
          terminalValueMethod: this.config.terminalValueMethod,
          projectionYears: this.config.projectionYears
        }
      };
      
    } catch (error) {
      console.error('Advanced DCF calculation failed:', error);
      throw new Error(`DCF calculation failed: ${error.message}`);
    }
  }

  /**
   * Build multi-stage growth projections
   * @private
   */
  buildMultiStageProjections(inputs) {
    const projections = [];
    let currentRevenue = inputs.revenue || 0;
    let currentEBITDA = inputs.adjustedEBITDA || 0;
    
    // If no growth stages defined, create default single stage
    const growthStages = this.config.growthStages.length > 0 ? 
      this.config.growthStages : 
      [{
        name: 'Growth Stage',
        years: this.config.projectionYears,
        revenueGrowth: inputs.revenueGrowth || 0.15,
        ebitdaMargin: inputs.ebitdaMargin || 0.25,
        capexAsRevenue: inputs.capexAsPercentOfRevenue || 0.04,
        workingCapitalAsRevenue: inputs.workingCapitalAsPercentOfRevenue || 0.15,
        depreciationAsRevenue: inputs.depreciationAsPercentOfRevenue || 0.035
      }];
    
    let year = 0;
    
    growthStages.forEach((stage, stageIndex) => {
      const stageYears = stage.years === Infinity ? 
        this.config.projectionYears - year : 
        Math.min(stage.years, this.config.projectionYears - year);
      
      for (let i = 0; i < stageYears && year < this.config.projectionYears; i++) {
        year++;
        
        // Revenue growth with potential transition smoothing
        const growthRate = this.calculateTransitionGrowthRate(stage, i, stageIndex, growthStages);
        currentRevenue *= (1 + growthRate);
        
        // EBITDA with margin evolution
        const ebitdaMargin = this.calculateEvolvingMargin(stage, i, inputs);
        currentEBITDA = currentRevenue * ebitdaMargin;
        
        // Depreciation & Amortization
        const depreciation = currentRevenue * stage.depreciationAsRevenue;
        const ebit = currentEBITDA - depreciation;
        
        // Taxes
        const taxRate = inputs.taxRate || 0.25;
        const taxes = ebit * taxRate;
        const nopat = ebit - taxes;
        
        // Capital Expenditure
        const capex = currentRevenue * stage.capexAsRevenue;
        
        // Working Capital
        const workingCapital = currentRevenue * stage.workingCapitalAsRevenue;
        const workingCapitalChange = i === 0 ? 
          workingCapital - (inputs.workingCapital || 0) : 
          workingCapital - projections[projections.length - 1].workingCapital;
        
        // Free Cash Flow
        const freeCashFlow = nopat + depreciation - capex - workingCapitalChange;
        
        projections.push({
          year,
          stage: stage.name,
          revenue: round(currentRevenue, 2),
          ebitda: round(currentEBITDA, 2),
          ebit: round(ebit, 2),
          nopat: round(nopat, 2),
          depreciation: round(depreciation, 2),
          taxes: round(taxes, 2),
          capex: round(capex, 2),
          workingCapital: round(workingCapital, 2),
          workingCapitalChange: round(workingCapitalChange, 2),
          freeCashFlow: round(freeCashFlow, 2),
          revenueGrowth: round(growthRate * 100, 2),
          ebitdaMargin: round(ebitdaMargin * 100, 2),
          assumptions: {
            growthRate,
            ebitdaMargin,
            taxRate,
            capexRatio: stage.capexAsRevenue,
            workingCapitalRatio: stage.workingCapitalAsRevenue
          }
        });
      }
    });
    
    return projections;
  }

  /**
   * Calculate transition growth rate between stages
   * @private
   */
  calculateTransitionGrowthRate(stage, yearIndex, stageIndex, allStages) {
    let growthRate = stage.revenueGrowth;
    
    // If this is a transition year (last year of stage), smooth to next stage
    if (yearIndex === stage.years - 1 && stageIndex < allStages.length - 1) {
      const nextStage = allStages[stageIndex + 1];
      const transitionWeight = 0.5; // 50% weight to next stage
      growthRate = (stage.revenueGrowth * (1 - transitionWeight)) + 
                   (nextStage.revenueGrowth * transitionWeight);
    }
    
    // Apply seasonal adjustments if configured
    if (this.config.seasonalAdjustments) {
      growthRate = this.applySeasonalAdjustment(growthRate, yearIndex);
    }
    
    return Math.max(0, growthRate); // Ensure non-negative growth
  }

  /**
   * Calculate evolving EBITDA margin
   * @private
   */
  calculateEvolvingMargin(stage, yearIndex, inputs) {
    let margin = stage.ebitdaMargin;
    
    // Allow for margin expansion/contraction over time
    if (stage.marginEvolution) {
      const evolutionRate = stage.marginEvolution.rate || 0;
      const evolutionYears = stage.marginEvolution.years || stage.years;
      const evolutionFactor = Math.min(yearIndex / evolutionYears, 1);
      margin += evolutionRate * evolutionFactor;
    }
    
    // Apply industry-specific margin constraints
    if (this.config.industryBenchmarks.maxMargin) {
      margin = Math.min(margin, this.config.industryBenchmarks.maxMargin);
    }
    
    return Math.max(0.01, margin); // Ensure minimum 1% margin
  }

  /**
   * Calculate free cash flows from projections
   * @private
   */
  calculateFreeCashFlows(projections, inputs) {
    return projections.map(proj => proj.freeCashFlow);
  }

  /**
   * Calculate present values of cash flows
   * @private
   */
  calculatePresentValues(freeCashFlows, wacc) {
    return freeCashFlows.map((fcf, index) => 
      fcf / Math.pow(1 + wacc, index + 1)
    );
  }

  /**
   * Validate inputs
   * @private
   */
  validateInputs(inputs, wacc) {
    if (!inputs.revenue && !inputs.adjustedEBITDA) {
      throw new Error('Either revenue or adjustedEBITDA must be provided');
    }
    
    if (typeof wacc !== 'number' || wacc <= 0 || wacc >= 1) {
      throw new Error('WACC must be a positive decimal less than 1');
    }
    
    if (inputs.revenue && inputs.revenue < 0) {
      throw new Error('Revenue must be non-negative');
    }
    
    if (inputs.adjustedEBITDA && inputs.adjustedEBITDA < 0) {
      throw new Error('Adjusted EBITDA must be non-negative');
    }
  }

  /**
   * Apply seasonal adjustment to growth rate
   * @private
   */
  applySeasonalAdjustment(growthRate, yearIndex) {
    if (!this.config.seasonalAdjustments) return growthRate;
    
    const quarter = (yearIndex % 4) + 1;
    const seasonalFactor = this.config.seasonalAdjustments[quarter] || 1;
    
    return growthRate * seasonalFactor;
  }
}

/**
 * Terminal Value Engine with Multiple Methodologies
 */
class TerminalValueEngine {
  constructor() {
    this.methods = {
      perpetuity: this.calculatePerpetuityTerminalValue.bind(this),
      exit_multiple: this.calculateExitMultipleTerminalValue.bind(this),
      hybrid: this.calculateHybridTerminalValue.bind(this)
    };
  }

  /**
   * Calculate terminal value using specified method
   */
  calculateTerminalValue(projections, freeCashFlows, wacc, method, inputs) {
    const methodFunction = this.methods[method];
    if (!methodFunction) {
      throw new Error(`Unknown terminal value method: ${method}`);
    }
    
    return methodFunction(projections, freeCashFlows, wacc, inputs);
  }

  /**
   * Perpetuity growth method
   * @private
   */
  calculatePerpetuityTerminalValue(projections, freeCashFlows, wacc, inputs) {
    const terminalGrowth = inputs.terminalGrowth || 0.03;
    const finalFCF = freeCashFlows[freeCashFlows.length - 1];
    
    if (terminalGrowth >= wacc) {
      throw new Error('Terminal growth rate must be less than WACC for perpetuity method');
    }
    
    const terminalFCF = finalFCF * (1 + terminalGrowth);
    const terminalValue = terminalFCF / (wacc - terminalGrowth);
    
    return {
      value: terminalValue,
      method: 'perpetuity',
      assumptions: {
        terminalGrowth,
        finalFCF,
        terminalFCF,
        wacc
      },
      validation: this.validatePerpetuityTerminalValue(terminalValue, projections, wacc)
    };
  }

  /**
   * Exit multiple method
   * @private
   */
  calculateExitMultipleTerminalValue(projections, freeCashFlows, wacc, inputs) {
    const exitMultiple = inputs.exitMultiple || 8.5;
    const finalEBITDA = projections[projections.length - 1].ebitda;
    
    const terminalValue = finalEBITDA * exitMultiple;
    
    return {
      value: terminalValue,
      method: 'exit_multiple',
      assumptions: {
        exitMultiple,
        finalEBITDA,
        terminalFCF: freeCashFlows[freeCashFlows.length - 1]
      },
      validation: this.validateExitMultipleTerminalValue(terminalValue, projections, exitMultiple)
    };
  }

  /**
   * Hybrid method (average of perpetuity and exit multiple)
   * @private
   */
  calculateHybridTerminalValue(projections, freeCashFlows, wacc, inputs) {
    const perpetuityResult = this.calculatePerpetuityTerminalValue(projections, freeCashFlows, wacc, inputs);
    const exitMultipleResult = this.calculateExitMultipleTerminalValue(projections, freeCashFlows, wacc, inputs);
    
    const hybridValue = (perpetuityResult.value + exitMultipleResult.value) / 2;
    
    return {
      value: hybridValue,
      method: 'hybrid',
      assumptions: {
        perpetuityValue: perpetuityResult.value,
        exitMultipleValue: exitMultipleResult.value,
        weight: 0.5
      },
      validation: {
        perpetuityValidation: perpetuityResult.validation,
        exitMultipleValidation: exitMultipleResult.validation
      }
    };
  }

  /**
   * Validate perpetuity terminal value
   * @private
   */
  validatePerpetuityTerminalValue(terminalValue, projections, wacc) {
    const finalFCF = projections[projections.length - 1].freeCashFlow;
    const terminalValuePercent = (terminalValue / (finalFCF / wacc)) * 100;
    
    return {
      reasonable: terminalValuePercent >= 50 && terminalValuePercent <= 200,
      terminalValuePercent,
      warning: terminalValuePercent > 150 ? 'Terminal value may be too high' : null
    };
  }

  /**
   * Validate exit multiple terminal value
   * @private
   */
  validateExitMultipleTerminalValue(terminalValue, projections, exitMultiple) {
    const finalEBITDA = projections[projections.length - 1].ebitda;
    const impliedMultiple = terminalValue / finalEBITDA;
    
    return {
      reasonable: impliedMultiple >= 3 && impliedMultiple <= 20,
      impliedMultiple,
      warning: impliedMultiple > 15 ? 'Exit multiple may be too high' : null
    };
  }
}

/**
 * Model Validation Framework
 */
class ModelValidationFramework {
  constructor() {
    this.validationRules = {
      revenueGrowth: { min: 0, max: 0.5, reasonable: 0.15 },
      ebitdaMargin: { min: 0.05, max: 0.6, reasonable: 0.25 },
      terminalGrowth: { min: 0, max: 0.08, reasonable: 0.03 },
      wacc: { min: 0.05, max: 0.25, reasonable: 0.12 }
    };
  }

  /**
   * Validate DCF model
   */
  validateDCF(projections, terminalValue, inputs, wacc) {
    const validations = {
      parameterValidation: this.validateParameters(inputs, wacc),
      projectionValidation: this.validateProjections(projections),
      terminalValueValidation: terminalValue.validation,
      overallScore: 0
    };
    
    // Calculate overall validation score
    const scores = [
      validations.parameterValidation.score,
      validations.projectionValidation.score,
      terminalValue.validation.reasonable ? 1 : 0.5
    ];
    
    validations.overallScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    validations.passed = validations.overallScore >= 0.8;
    
    return validations;
  }

  /**
   * Validate input parameters
   * @private
   */
  validateParameters(inputs, wacc) {
    const issues = [];
    let score = 1;
    
    // Check revenue growth
    if (inputs.revenueGrowth) {
      const growth = inputs.revenueGrowth;
      if (growth < this.validationRules.revenueGrowth.min || 
          growth > this.validationRules.revenueGrowth.max) {
        issues.push(`Revenue growth (${growth}) outside reasonable range`);
        score *= 0.8;
      }
    }
    
    // Check EBITDA margin
    if (inputs.ebitdaMargin) {
      const margin = inputs.ebitdaMargin;
      if (margin < this.validationRules.ebitdaMargin.min || 
          margin > this.validationRules.ebitdaMargin.max) {
        issues.push(`EBITDA margin (${margin}) outside reasonable range`);
        score *= 0.8;
      }
    }
    
    // Check terminal growth
    if (inputs.terminalGrowth) {
      const terminalGrowth = inputs.terminalGrowth;
      if (terminalGrowth >= wacc) {
        issues.push('Terminal growth rate must be less than WACC');
        score *= 0.5;
      }
    }
    
    return {
      score: Math.max(0, score),
      issues,
      passed: issues.length === 0
    };
  }

  /**
   * Validate projections
   * @private
   */
  validateProjections(projections) {
    const issues = [];
    let score = 1;
    
    // Check for negative cash flows
    const negativeCashFlows = projections.filter(p => p.freeCashFlow < 0);
    if (negativeCashFlows.length > 0) {
      issues.push(`${negativeCashFlows.length} years have negative free cash flows`);
      score *= 0.9;
    }
    
    // Check for unrealistic growth rates
    const unrealisticGrowth = projections.filter(p => p.revenueGrowth > 0.5);
    if (unrealisticGrowth.length > 0) {
      issues.push(`${unrealisticGrowth.length} years have growth rates > 50%`);
      score *= 0.8;
    }
    
    // Check for margin deterioration
    const margins = projections.map(p => p.ebitdaMargin);
    const marginDecline = margins.some((margin, i) => i > 0 && margin < margins[i-1] * 0.8);
    if (marginDecline) {
      issues.push('Significant EBITDA margin deterioration detected');
      score *= 0.9;
    }
    
    return {
      score: Math.max(0, score),
      issues,
      passed: issues.length === 0
    };
  }
}

/**
 * Sensitivity Analysis Engine
 */
class SensitivityAnalysisEngine {
  constructor() {
    this.sensitivityRanges = {
      revenueGrowth: { min: -0.05, max: 0.25, steps: 11 },
      ebitdaMargin: { min: 0.15, max: 0.35, steps: 11 },
      wacc: { min: 0.08, max: 0.16, steps: 11 },
      terminalGrowth: { min: 0.01, max: 0.05, steps: 11 }
    };
  }

  /**
   * Perform comprehensive sensitivity analysis
   */
  performSensitivityAnalysis(inputs, wacc, baseEnterpriseValue) {
    const results = {
      revenueGrowth: this.analyzeSensitivity('revenueGrowth', inputs, wacc, baseEnterpriseValue),
      ebitdaMargin: this.analyzeSensitivity('ebitdaMargin', inputs, wacc, baseEnterpriseValue),
      wacc: this.analyzeSensitivity('wacc', inputs, wacc, baseEnterpriseValue),
      terminalGrowth: this.analyzeSensitivity('terminalGrowth', inputs, wacc, baseEnterpriseValue),
      tornado: this.generateTornadoChart(inputs, wacc, baseEnterpriseValue)
    };
    
    return results;
  }

  /**
   * Analyze sensitivity for a specific parameter
   * @private
   */
  analyzeSensitivity(parameter, inputs, wacc, baseValue) {
    const range = this.sensitivityRanges[parameter];
    const values = [];
    const enterpriseValues = [];
    
    for (let i = 0; i < range.steps; i++) {
      const value = range.min + (range.max - range.min) * (i / (range.steps - 1));
      values.push(value);
      
      // Create modified inputs
      const modifiedInputs = { ...inputs };
      modifiedInputs[parameter] = value;
      
      // Calculate enterprise value with modified inputs
      const engine = new AdvancedDCFEngine();
      const result = engine.calculateMultiStageDCF(modifiedInputs, parameter === 'wacc' ? value : wacc);
      enterpriseValues.push(result.enterpriseValue);
    }
    
    return {
      parameter,
      values,
      enterpriseValues,
      impact: enterpriseValues.map(ev => ((ev - baseValue) / baseValue) * 100),
      maxImpact: Math.max(...enterpriseValues.map(ev => Math.abs((ev - baseValue) / baseValue) * 100))
    };
  }

  /**
   * Generate tornado chart data
   * @private
   */
  generateTornadoChart(inputs, wacc, baseValue) {
    const parameters = ['revenueGrowth', 'ebitdaMargin', 'wacc', 'terminalGrowth'];
    const impacts = [];
    
    parameters.forEach(param => {
      const analysis = this.analyzeSensitivity(param, inputs, wacc, baseValue);
      impacts.push({
        parameter: param,
        maxImpact: analysis.maxImpact
      });
    });
    
    return impacts.sort((a, b) => b.maxImpact - a.maxImpact);
  }
}

export default AdvancedDCFEngine;
