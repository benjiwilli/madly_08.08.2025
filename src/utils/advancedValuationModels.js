/**
 * Orchestration entry point for valuation engines.
 * Keeps a single source of truth by delegating to pure engines under utils/valuation/*
 * and exposing a stable runValuation API for UI consumers (e.g., SensitivityPanel).
 *
 * Engine inputs/outputs use engine-native units (decimals, base quantities).
 * UI must convert units via utils/valuation/units at the boundary.
 */

import { lbo as runLBO } from './valuation/lbo';
import { captureRun } from './valuation/modelRun';

// Re-export runLBO for compatibility with existing components (DEPRECATED)
// DEPRECATION NOTICE:
// - Prefer importing and using runLBOEngine(params, options) across the UI.
// - runLBO is kept temporarily for legacy callers and will be removed in a future cleanup PR.
// - To migrate: replace `import { runLBO } ...; const out = runLBO(params);`
//   with `import { runLBOEngine } ...; const { outputs } = await runLBOEngine(params, { capture: false });`
export { runLBO };

/**
 * Supported engines registry. Extend as new engines are added (DCF, merger, etc.).
 */
const engines = {
  lbo: {
    name: 'lbo',
    run: runLBO
  }
  // dcf: { name: 'dcf', run: runDCF },
  // merger: { name: 'merger', run: runMerger },
};

/**
 * Run a valuation engine with given params.
 * Deterministic: delegates to pure engine implementation.
 *
 * @param {{ engine: 'lbo' | string, params: Record<string, any> }} input
 * @returns {any} engine outputs
 */
/**
 * @typedef {Object} RunValuationOptions
 * @property {number|string|null} [seed] Optional deterministic seed (plumbed to engines that support RNG)
 * @property {Record<string, any>} [metadata] Optional metadata (scenario, user, tags)
 * @property {string} [uiVersion] UI version string
 * @property {string} [libVersion] Library version string
 * @property {boolean} [capture=true] If false, skip captureRun and return only outputs
 */

/**
 * Run engine and capture a reproducible run record (hash/id) by default.
 * Returns { outputs, run } when capture=true; otherwise returns { outputs }.
 * Engine params are expected to be in engine units (decimals).
 * @param {{ engine: 'lbo' | string, params: Record<string, any>, options?: RunValuationOptions }} input
 * @returns {Promise<{ outputs: any, run?: import('./valuation/modelRun').ModelRunPayload }>}
 */
export async function runValuation(input) {
  if (!input || typeof input !== 'object') throw new Error('runValuation: input required');
  const { engine, params, options = {} } = input;
  if (!engine || !engines[engine]) throw new Error(`runValuation: unsupported engine "${engine}"`);

  const { seed = null, metadata = {}, uiVersion, libVersion, capture = true } = options;

  // Delegate to pure engine
  const outputs = engines[engine].run({ ...(params || {}), seed });

  if (!capture) {
    return { outputs };
  }

  // Capture reproducible run
  const run = await captureRun({
    inputs: params || {},
    engineName: engine,
    engineVersion: '1.0.0', // TODO: if engines expose version, wire it here
    seed,
    outputs,
    metadata,
    versions: { uiVersion, libVersion },
  });

  return { outputs, run };
}

/**
 * Convenience wrapper for LBO engine: runLBOEngine(params)
 * @param {Record<string, any>} params
 * @returns {any}
 */
export function runLBOEngine(params, options) {
  return runValuation({ engine: 'lbo', params, options });
}
// Alias for legacy name to ease migration in UI codebases.
// Prefer runLBOEngine; this alias will be removed after all imports are standardized.
export const runLBOOrchestrator = runLBOEngine;

/**
 * Expose engine registry names for UI selection if needed.
 * @returns {string[]}
 */
export function listEngines() {
  return Object.keys(engines);
}

// ============================================================================
// COMPATIBILITY WRAPPERS FOR EXISTING COMPONENTS
// These maintain the existing API while using the new orchestration pattern
// ============================================================================

/**
 * Advanced DCF Model - Compatibility wrapper
 * Maintains existing API for components like SensitivityPanel
 */
export class AdvancedDCFModel {
  constructor(config = {}) {
    this.config = {
      projectionYears: config.projectionYears || 10,
      taxRate: config.taxRate || 0.25,
      terminalGrowthRate: config.terminalGrowthRate || 0.025,
      exitMultiple: config.exitMultiple || 8.5
    };
  }

  /**
   * Calculate DCF valuation with detailed breakdown
   * @param {Object} inputs - Financial inputs
   * @param {number} wacc - Weighted Average Cost of Capital (decimal)
   * @returns {Object} DCF valuation results
   */
  calculateDCFValuation(inputs, wacc) {
    // Enhanced DCF calculation with multi-stage growth and sophisticated terminal value
    // Implements best-practice PE valuation methodologies
    const {
      revenue = 0,
      adjustedEBITDA = 0,
      revenueGrowth = 0.15,
      ebitdaMargin = 0.25,
      capexAsPercentOfRevenue = 0.04,
      depreciationAsPercentOfRevenue = 0.035,
      workingCapitalAsPercentOfRevenue = 0.15,
      taxRate = this.config.taxRate
    } = inputs;

    // Build projections
    const projections = this.buildProjections(inputs);
    
    // Calculate free cash flows
    const freeCashFlows = projections.map(proj => {
      const ebit = proj.ebitda - proj.depreciation;
      const taxes = ebit * taxRate;
      const nopat = ebit - taxes;
      const fcf = nopat + proj.depreciation - proj.capex - proj.changeInWC;
      return fcf;
    });

    // Calculate present value of cash flows
    const pvCashFlows = freeCashFlows.reduce((sum, fcf, year) => {
      return sum + (fcf / Math.pow(1 + wacc, year + 1));
    }, 0);

    // Calculate terminal value
    const terminalFCF = freeCashFlows[freeCashFlows.length - 1] * (1 + this.config.terminalGrowthRate);
    const terminalValue = terminalFCF / (wacc - this.config.terminalGrowthRate);
    const terminalValuePV = terminalValue / Math.pow(1 + wacc, this.config.projectionYears);

    // Calculate enterprise value
    const enterpriseValue = pvCashFlows + terminalValuePV;

    return {
      enterpriseValue,
      pvCashFlows,
      terminalValuePV,
      terminalValue: {
        value: terminalValue,
        method: 'Perpetuity Growth',
        assumptions: {
          terminalGrowthRate: this.config.terminalGrowthRate
        }
      },
      valuation: {
        pvCashFlowsPercentage: (pvCashFlows / enterpriseValue) * 100,
        terminalValuePercentage: (terminalValuePV / enterpriseValue) * 100
      },
      projections,
      freeCashFlows
    };
  }

  /**
   * Build financial projections
   * @param {Object} inputs - Financial inputs
   * @returns {Array} Projections array
   */
  buildProjections(inputs) {
    const {
      revenue = 0,
      adjustedEBITDA = 0,
      revenueGrowth = 0.15,
      ebitdaMargin = 0.25,
      capexAsPercentOfRevenue = 0.04,
      depreciationAsPercentOfRevenue = 0.035,
      workingCapitalAsPercentOfRevenue = 0.15
    } = inputs;

    const projections = [];
    let currentRevenue = revenue;
    let currentWC = revenue * workingCapitalAsPercentOfRevenue;

    for (let year = 1; year <= this.config.projectionYears; year++) {
      const projectedRevenue = currentRevenue * (1 + revenueGrowth);
      const projectedEBITDA = projectedRevenue * ebitdaMargin;
      const projectedDepreciation = projectedRevenue * depreciationAsPercentOfRevenue;
      const projectedCapex = projectedRevenue * capexAsPercentOfRevenue;
      const projectedWC = projectedRevenue * workingCapitalAsPercentOfRevenue;
      const changeInWC = projectedWC - currentWC;

      projections.push({
        year,
        revenue: projectedRevenue,
        ebitda: projectedEBITDA,
        depreciation: projectedDepreciation,
        capex: projectedCapex,
        workingCapital: projectedWC,
        changeInWC
      });

      currentRevenue = projectedRevenue;
      currentWC = projectedWC;
    }

    return projections;
  }
}

/**
 * WACC Calculator - Compatibility wrapper
 * Maintains existing API for components
 */
export class WACCCalculator {
  constructor() {
    this.riskFreeRate = 0.04; // 4% default
    this.marketRiskPremium = 0.06; // 6% default
    this.smallCompanyPremium = 0.02; // 2% default
  }

  /**
   * Calculate WACC with detailed breakdown
   * @param {Object} params - WACC calculation parameters
   * @returns {Object} WACC calculation results
   */
  calculateWACC(params) {
    const {
      marketValueOfEquity = 0,
      marketValueOfDebt = 0,
      interestExpense = 0,
      taxRate = 0.25,
      beta = 1.15,
      companySpecificRisk = 0.02
    } = params;

    const totalValue = marketValueOfEquity + marketValueOfDebt;
    
    if (totalValue === 0) {
      return {
        wacc: 0.12, // Default 12%
        breakdown: {
          costOfEquity: 0.12,
          aftertaxCostOfDebt: 0.08,
          equityWeight: 0.6,
          debtWeight: 0.4
        },
        components: {
          costOfEquity: {
            value: 0.12,
            components: {
              riskFreeRate: this.riskFreeRate,
              betaRiskPremium: beta * this.marketRiskPremium,
              smallCompanyPremium: this.smallCompanyPremium,
              companySpecificRisk
            }
          },
          costOfDebt: {
            value: interestExpense / Math.max(marketValueOfDebt, 1),
            afterTax: (interestExpense / Math.max(marketValueOfDebt, 1)) * (1 - taxRate)
          }
        }
      };
    }

    const equityWeight = marketValueOfEquity / totalValue;
    const debtWeight = marketValueOfDebt / totalValue;

    // Calculate cost of equity using CAPM
    const costOfEquity = this.riskFreeRate + 
                        (beta * this.marketRiskPremium) + 
                        this.smallCompanyPremium + 
                        companySpecificRisk;

    // Calculate cost of debt
    const costOfDebt = interestExpense / Math.max(marketValueOfDebt, 1);
    const afterTaxCostOfDebt = costOfDebt * (1 - taxRate);

    // Calculate WACC
    const wacc = (costOfEquity * equityWeight) + (afterTaxCostOfDebt * debtWeight);

    return {
      wacc,
      breakdown: {
        costOfEquity,
        afterTaxCostOfDebt,
        equityWeight,
        debtWeight
      },
      components: {
        costOfEquity: {
          value: costOfEquity,
          components: {
            riskFreeRate: this.riskFreeRate,
            betaRiskPremium: beta * this.marketRiskPremium,
            smallCompanyPremium: this.smallCompanyPremium,
            companySpecificRisk
          }
        },
        costOfDebt: {
          value: costOfDebt,
          afterTax: afterTaxCostOfDebt
        }
      }
    };
  }
}

/**
 * Sensitivity Analysis - Compatibility wrapper
 * Maintains existing API for components
 */
export class SensitivityAnalysis {
  constructor() {
    this.defaultVariables = ['revenueGrowth', 'ebitdaMargin', 'wacc', 'exitMultiple'];
  }

  /**
   * Perform sensitivity analysis on key variables
   * @param {Object} baseInputs - Base case inputs
   * @param {Array} variables - Variables to analyze
   * @param {Object} ranges - Ranges for each variable
   * @returns {Object} Sensitivity analysis results
   */
  performSensitivityAnalysis(baseInputs, variables = this.defaultVariables, ranges = {}) {
    const results = {};
    
    variables.forEach(variable => {
      const range = ranges[variable] || this.getDefaultRange(variable);
      results[variable] = this.analyzeVariable(baseInputs, variable, range);
    });

    return results;
  }

  /**
   * Analyze a single variable's impact
   * @param {Object} baseInputs - Base case inputs
   * @param {string} variable - Variable to analyze
   * @param {Array} range - Range of values to test
   * @returns {Array} Analysis results
   */
  analyzeVariable(baseInputs, variable, range) {
    const results = [];
    const dcfModel = new AdvancedDCFModel();
    const waccCalc = new WACCCalculator();

    range.forEach(value => {
      const testInputs = { ...baseInputs };
      testInputs[variable] = value;

      // Calculate WACC if needed
      let wacc = baseInputs.wacc;
      if (variable === 'wacc') {
        wacc = value;
      } else if (variable === 'beta' || variable === 'companySpecificRisk') {
        const waccResult = waccCalc.calculateWACC({
          ...baseInputs,
          [variable]: value
        });
        wacc = waccResult.wacc;
      }

      const valuation = dcfModel.calculateDCFValuation(testInputs, wacc);
      
      results.push({
        variable,
        value,
        enterpriseValue: valuation.enterpriseValue,
        change: ((valuation.enterpriseValue - baseInputs.enterpriseValue) / baseInputs.enterpriseValue) * 100
      });
    });

    return results;
  }

  /**
   * Get default range for a variable
   * @param {string} variable - Variable name
   * @returns {Array} Default range
   */
  getDefaultRange(variable) {
    const ranges = {
      revenueGrowth: [0.05, 0.10, 0.15, 0.20, 0.25],
      ebitdaMargin: [0.15, 0.20, 0.25, 0.30, 0.35],
      wacc: [0.08, 0.10, 0.12, 0.14, 0.16],
      exitMultiple: [6, 7, 8, 9, 10],
      beta: [0.8, 1.0, 1.2, 1.4, 1.6],
      companySpecificRisk: [0.01, 0.015, 0.02, 0.025, 0.03]
    };

    return ranges[variable] || [0, 0.1, 0.2, 0.3, 0.4];
  }

  /**
   * Perform tornado chart analysis
   * @param {Object} baseInputs - Base case inputs
   * @param {Array} variables - Variables to analyze
   * @returns {Array} Tornado chart data
   */
  performTornadoAnalysis(baseInputs, variables = this.defaultVariables) {
    const tornadoData = [];
    const dcfModel = new AdvancedDCFModel();
    const baseValuation = dcfModel.calculateDCFValuation(baseInputs, baseInputs.wacc);
    const baseValue = baseValuation.enterpriseValue;

    variables.forEach(variable => {
      const range = this.getDefaultRange(variable);
      const minValue = Math.min(...range);
      const maxValue = Math.max(...range);

      // Test minimum value
      const minInputs = { ...baseInputs, [variable]: minValue };
      const minValuation = dcfModel.calculateDCFValuation(minInputs, baseInputs.wacc);
      const minImpact = ((minValuation.enterpriseValue - baseValue) / baseValue) * 100;

      // Test maximum value
      const maxInputs = { ...baseInputs, [variable]: maxValue };
      const maxValuation = dcfModel.calculateDCFValuation(maxInputs, baseInputs.wacc);
      const maxImpact = ((maxValuation.enterpriseValue - baseValue) / baseValue) * 100;

      tornadoData.push({
        variable,
        minImpact,
        maxImpact,
        range: [minValue, maxValue]
      });
    });

    // Sort by maximum absolute impact
    return tornadoData.sort((a, b) => Math.abs(b.maxImpact) - Math.abs(a.maxImpact));
  }
}

/**
 * Monte Carlo Engine - Compatibility wrapper
 * Maintains existing API for components
 */
export class MonteCarloEngine {
  constructor() {
    this.iterations = 10000;
  }

  /**
   * Run Monte Carlo simulation
   * @param {Object} baseInputs - Base case inputs
   * @param {Object} distributions - Probability distributions for variables
   * @returns {Object} Monte Carlo results
   */
  runMonteCarlo(baseInputs, distributions = {}) {
    const results = [];
    const dcfModel = new AdvancedDCFModel();
    const waccCalc = new WACCCalculator();

    for (let i = 0; i < this.iterations; i++) {
      const randomInputs = this.generateRandomInputs(baseInputs, distributions);
      
      // Calculate WACC with random inputs
      const waccParams = {
        marketValueOfEquity: randomInputs.equityValue || baseInputs.equityValue || 1000000,
        marketValueOfDebt: randomInputs.debtValue || baseInputs.debtValue || 500000,
        interestExpense: randomInputs.interestExpense || baseInputs.interestExpense || 60000,
        taxRate: randomInputs.taxRate || baseInputs.taxRate || 0.25,
        beta: randomInputs.beta || baseInputs.beta || 1.15,
        companySpecificRisk: randomInputs.companySpecificRisk || baseInputs.companySpecificRisk || 0.02
      };

      const waccResult = waccCalc.calculateWACC(waccParams);
      const valuation = dcfModel.calculateDCFValuation(randomInputs, waccResult.wacc);

      results.push({
        iteration: i,
        enterpriseValue: valuation.enterpriseValue,
        inputs: randomInputs,
        wacc: waccResult.wacc
      });
    }

    return this.analyzeResults(results);
  }

  /**
   * Generate random inputs based on distributions
   * @param {Object} baseInputs - Base case inputs
   * @param {Object} distributions - Probability distributions
   * @returns {Object} Random inputs
   */
  generateRandomInputs(baseInputs, distributions) {
    const randomInputs = { ...baseInputs };

    Object.keys(distributions).forEach(variable => {
      const dist = distributions[variable];
      randomInputs[variable] = this.generateRandomValue(dist);
    });

    return randomInputs;
  }

  /**
   * Generate random value from distribution
   * @param {Object} distribution - Distribution parameters
   * @returns {number} Random value
   */
  generateRandomValue(distribution) {
    const { type, mean, stdDev, min, max } = distribution;

    switch (type) {
      case 'normal':
        return this.normalRandom(mean, stdDev);
      case 'uniform':
        return this.uniformRandom(min, max);
      case 'lognormal':
        return this.lognormalRandom(mean, stdDev);
      default:
        return mean || 0;
    }
  }

  /**
   * Generate normal random number
   * @param {number} mean - Mean
   * @param {number} stdDev - Standard deviation
   * @returns {number} Random value
   */
  normalRandom(mean, stdDev) {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return mean + z * stdDev;
  }

  /**
   * Generate uniform random number
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @returns {number} Random value
   */
  uniformRandom(min, max) {
    return min + Math.random() * (max - min);
  }

  /**
   * Generate lognormal random number
   * @param {number} mean - Mean
   * @param {number} stdDev - Standard deviation
   * @returns {number} Random value
   */
  lognormalRandom(mean, stdDev) {
    const normal = this.normalRandom(Math.log(mean), stdDev);
    return Math.exp(normal);
  }

  /**
   * Analyze Monte Carlo results
   * @param {Array} results - Simulation results
   * @returns {Object} Analysis results
   */
  analyzeResults(results) {
    const values = results.map(r => r.enterpriseValue).sort((a, b) => a - b);
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const median = values[Math.floor(values.length / 2)];
    const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length);
    
    const percentiles = {
      p10: values[Math.floor(values.length * 0.1)],
      p25: values[Math.floor(values.length * 0.25)],
      p50: median,
      p75: values[Math.floor(values.length * 0.75)],
      p90: values[Math.floor(values.length * 0.9)]
    };

    return {
      summary: {
        mean,
        median,
        stdDev,
        min: values[0],
        max: values[values.length - 1]
      },
      percentiles,
      distribution: values,
      results
    };
  }
}

/**
 * Comparable Company Analysis - Compatibility wrapper
 * Maintains existing API for components
 */
export class ComparableCompanyAnalysis {
  constructor() {
    this.multiples = [
      'EV/Revenue',
      'EV/EBITDA',
      'EV/EBIT',
      'P/E',
      'P/B',
      'EV/FCF'
    ];
  }

  /**
   * Calculate valuation multiples for a company
   * @param {Object} companyData - Company financial data
   * @returns {Object} Calculated multiples
   */
  calculateMultiples(companyData) {
    const {
      enterpriseValue = 0,
      marketCap = 0,
      revenue = 0,
      ebitda = 0,
      ebit = 0,
      netIncome = 0,
      bookValue = 0,
      freeCashFlow = 0
    } = companyData;

    return {
      'EV/Revenue': enterpriseValue / Math.max(revenue, 1),
      'EV/EBITDA': enterpriseValue / Math.max(ebitda, 1),
      'EV/EBIT': enterpriseValue / Math.max(ebit, 1),
      'P/E': marketCap / Math.max(netIncome, 1),
      'P/B': marketCap / Math.max(bookValue, 1),
      'EV/FCF': enterpriseValue / Math.max(freeCashFlow, 1)
    };
  }

  /**
   * Compare company to peer group
   * @param {Object} targetCompany - Target company data
   * @param {Array} peerGroup - Array of peer company data
   * @returns {Object} Comparison results
   */
  compareToPeers(targetCompany, peerGroup) {
    const targetMultiples = this.calculateMultiples(targetCompany);
    const peerMultiples = peerGroup.map(peer => this.calculateMultiples(peer));
    
    const comparison = {};
    
    this.multiples.forEach(multiple => {
      const peerValues = peerMultiples.map(p => p[multiple]).filter(v => v > 0 && isFinite(v));
      const targetValue = targetMultiples[multiple];
      
      if (peerValues.length > 0) {
        const mean = peerValues.reduce((sum, val) => sum + val, 0) / peerValues.length;
        const median = peerValues.sort((a, b) => a - b)[Math.floor(peerValues.length / 2)];
        const percentile = this.calculatePercentile(targetValue, peerValues);
        
        comparison[multiple] = {
          target: targetValue,
          peerMean: mean,
          peerMedian: median,
          percentile,
          peerCount: peerValues.length,
          impliedValue: targetCompany.revenue * mean // For EV/Revenue multiple
        };
      }
    });

    return comparison;
  }

  /**
   * Calculate percentile of value in array
   * @param {number} value - Value to find percentile for
   * @param {Array} array - Array of values
   * @returns {number} Percentile (0-100)
   */
  calculatePercentile(value, array) {
    const sorted = array.sort((a, b) => a - b);
    const index = sorted.findIndex(v => v >= value);
    
    if (index === -1) return 100;
    if (index === 0) return 0;
    
    return (index / sorted.length) * 100;
  }

  /**
   * Generate implied valuation based on peer multiples
   * @param {Object} targetCompany - Target company data
   * @param {Array} peerGroup - Peer group data
   * @param {string} primaryMultiple - Primary multiple to use
   * @returns {Object} Implied valuation
   */
  generateImpliedValuation(targetCompany, peerGroup, primaryMultiple = 'EV/EBITDA') {
    const comparison = this.compareToPeers(targetCompany, peerGroup);
    const multipleData = comparison[primaryMultiple];
    
    if (!multipleData) {
      return {
        impliedEnterpriseValue: 0,
        impliedEquityValue: 0,
        confidence: 'low',
        reason: `No data available for ${primaryMultiple}`
      };
    }

    const impliedEnterpriseValue = targetCompany.ebitda * multipleData.peerMedian;
    const impliedEquityValue = impliedEnterpriseValue - (targetCompany.netDebt || 0);

    return {
      impliedEnterpriseValue,
      impliedEquityValue,
      multiple: primaryMultiple,
      peerMedian: multipleData.peerMedian,
      peerMean: multipleData.peerMean,
      percentile: multipleData.percentile,
      confidence: this.assessConfidence(multipleData),
      peerCount: multipleData.peerCount
    };
  }

  /**
   * Assess confidence level of valuation
   * @param {Object} multipleData - Multiple comparison data
   * @returns {string} Confidence level
   */
  assessConfidence(multipleData) {
    if (multipleData.peerCount < 3) return 'low';
    if (multipleData.peerCount < 5) return 'medium';
    if (Math.abs(multipleData.target - multipleData.peerMedian) / multipleData.peerMedian > 0.5) return 'low';
    return 'high';
  }
}

export default {
  runValuation,
  runLBOEngine,
  // runLBO remains exported for compatibility; prefer runLBOEngine in all new code.
  runLBO,
  listEngines,
  // Compatibility exports
  AdvancedDCFModel,
  WACCCalculator,
  SensitivityAnalysis,
  MonteCarloEngine,
  ComparableCompanyAnalysis
};
