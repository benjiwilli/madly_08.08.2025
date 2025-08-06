/**
 * Valuation Risk Analytics Integration
 * Specialized risk analysis for DCF and LBO models with institutional-grade correlation modeling
 */

import { runCorrelatedMonteCarloSimulation } from './monteCarloEngine.js';
import { computeDCF, computeTerminalValue } from '../valuation-core/dcfEngine.js';
import { lbo } from '../../utils/valuation/lbo.js';
import { round, makePolicy } from '../valuation-core/policy.js';

/**
 * Comprehensive DCF risk analysis with correlation modeling
 */
export function analyzeDCFRisk({
  baseParams,
  correlationAssumptions = {},
  iterations = 5000,
  confidenceLevels = [0.95, 0.99],
  stressScenarios = [],
  policy
}) {
  const p = makePolicy(policy);
  
  // Define default correlation matrix for key DCF variables
  const defaultCorrelationMatrix = [
    // [revenueGrowth, ebitdaMargin, wacc, terminalGrowth, capexRatio]
    [1.00,  0.30,  -0.20,  0.60,  0.15],  // revenueGrowth
    [0.30,  1.00,  -0.10,  0.25,  -0.05], // ebitdaMargin  
    [-0.20, -0.10,  1.00, -0.15,  0.05],  // wacc
    [0.60,  0.25,  -0.15,  1.00,  0.10],  // terminalGrowth
    [0.15, -0.05,   0.05,  0.10,  1.00]   // capexRatio
  ];
  
  const correlationMatrix = correlationAssumptions.matrix || defaultCorrelationMatrix;
  
  // Define distribution parameters for key variables
  const distributionParams = {
    revenueGrowth: {
      distribution: 'normal',
      mean: baseParams.revenueGrowth || 0.15,
      stdDev: correlationAssumptions.revenueGrowthStdDev || 0.05,
      min: -0.10,
      max: 0.50,
      ...correlationAssumptions.revenueGrowth
    },
    ebitdaMargin: {
      distribution: 'normal', 
      mean: baseParams.ebitdaMargin || 0.20,
      stdDev: correlationAssumptions.ebitdaMarginStdDev || 0.03,
      min: 0.05,
      max: 0.40,
      ...correlationAssumptions.ebitdaMargin
    },
    wacc: {
      distribution: 'normal',
      mean: baseParams.wacc || 0.12,
      stdDev: correlationAssumptions.waccStdDev || 0.02,
      min: 0.06,
      max: 0.25,
      ...correlationAssumptions.wacc
    },
    terminalGrowth: {
      distribution: 'normal',
      mean: baseParams.terminalGrowth || 0.03,
      stdDev: correlationAssumptions.terminalGrowthStdDev || 0.01,
      min: 0.00,
      max: 0.06,
      ...correlationAssumptions.terminalGrowth
    },
    capexRatio: {
      distribution: 'normal',
      mean: baseParams.capexRatio || 0.05,
      stdDev: correlationAssumptions.capexRatioStdDev || 0.02,
      min: 0.01,
      max: 0.15,
      ...correlationAssumptions.capexRatio
    }
  };
  
  // DCF valuation function
  const dcfValuationFunction = (params) => {
    const projectionYears = 5;
    const projections = [];
    let currentRevenue = baseParams.revenue || 1000;
    
    // Build cash flow projections
    for (let year = 1; year <= projectionYears; year++) {
      const yearRevenue = currentRevenue * Math.pow(1 + params.revenueGrowth, year);
      const yearEBITDA = yearRevenue * params.ebitdaMargin;
      const yearEBIT = yearEBITDA - (yearRevenue * 0.02); // Assume 2% depreciation
      const yearTaxes = yearEBIT * (baseParams.taxRate || 0.25);
      const yearNOPAT = yearEBIT - yearTaxes;
      const yearCapex = yearRevenue * params.capexRatio;
      const yearWorkingCapitalChange = yearRevenue * (baseParams.workingCapitalRatio || 0.02);
      const yearFreeCashFlow = yearNOPAT + (yearRevenue * 0.02) - yearCapex - yearWorkingCapitalChange;
      
      projections.push({
        year,
        revenue: yearRevenue,
        ebitda: yearEBITDA,
        freeCashFlow: yearFreeCashFlow
      });
    }
    
    const cashFlows = projections.map(p => p.freeCashFlow);
    
    // Calculate terminal value
    const terminalValueResult = computeTerminalValue({
      method: "gordon_growth",
      cashFlows,
      discountRate: params.wacc,
      growthRate: params.terminalGrowth
    });
    
    // Run DCF
    const dcfResult = computeDCF({
      cashFlows,
      discountRate: params.wacc,
      terminal: {
        tv: terminalValueResult.terminalValue,
        method: "gordon_growth",
        growthRate: params.terminalGrowth
      }
    });
    
    const equityValue = dcfResult.enterpriseValue - (baseParams.netDebt || 0);
    
    return {
      enterpriseValue: dcfResult.enterpriseValue,
      equityValue: Math.max(0, equityValue),
      terminalValue: terminalValueResult.terminalValue,
      terminalValuePercent: terminalValueResult.qualityMetrics.terminalValueAsPercentOfEV,
      projections,
      dcfComponents: dcfResult
    };
  };
  
  // Define stress scenarios
  const defaultStressScenarios = [
    {
      name: "Recession Scenario",
      description: "Economic recession with reduced growth and higher discount rates",
      parameters: {
        revenueGrowth: (baseParams.revenueGrowth || 0.15) - 0.10,
        ebitdaMargin: (baseParams.ebitdaMargin || 0.20) - 0.05,
        wacc: (baseParams.wacc || 0.12) + 0.03,
        terminalGrowth: Math.max(0.01, (baseParams.terminalGrowth || 0.03) - 0.01)
      }
    },
    {
      name: "High Growth Scenario", 
      description: "Optimistic growth scenario with market expansion",
      parameters: {
        revenueGrowth: (baseParams.revenueGrowth || 0.15) + 0.05,
        ebitdaMargin: (baseParams.ebitdaMargin || 0.20) + 0.02,
        wacc: (baseParams.wacc || 0.12) - 0.01,
        terminalGrowth: Math.min(0.05, (baseParams.terminalGrowth || 0.03) + 0.01)
      }
    },
    {
      name: "Margin Compression",
      description: "Competitive pressure leading to margin compression",
      parameters: {
        ebitdaMargin: (baseParams.ebitdaMargin || 0.20) - 0.08,
        capexRatio: (baseParams.capexRatio || 0.05) + 0.02
      }
    },
    {
      name: "Interest Rate Shock",
      description: "Sudden increase in interest rates",
      parameters: {
        wacc: (baseParams.wacc || 0.12) + 0.05
      }
    },
    ...stressScenarios
  ];
  
  // Run Monte Carlo simulation
  return runCorrelatedMonteCarloSimulation({
    baseParams,
    correlationMatrix,
    distributionParams,
    valuationFunction: dcfValuationFunction,
    iterations,
    confidenceLevels,
    stressScenarios: defaultStressScenarios,
    policy
  });
}

/**
 * Comprehensive LBO risk analysis with debt structure correlation
 */
export function analyzeLBORisk({
  baseParams,
  correlationAssumptions = {},
  iterations = 5000,
  confidenceLevels = [0.95, 0.99],
  stressScenarios = [],
  policy
}) {
  const p = makePolicy(policy);
  
  // LBO-specific correlation matrix
  const defaultCorrelationMatrix = [
    // [ebitdaGrowth, exitMultiple, leverageRatio, interestRate]
    [1.00,  0.40, -0.30,  0.15],  // ebitdaGrowth
    [0.40,  1.00, -0.20,  0.10],  // exitMultiple
    [-0.30, -0.20,  1.00,  0.60], // leverageRatio
    [0.15,  0.10,  0.60,  1.00]   // interestRate
  ];
  
  const correlationMatrix = correlationAssumptions.matrix || defaultCorrelationMatrix;
  
  // Distribution parameters for LBO variables
  const distributionParams = {
    ebitdaGrowth: {
      distribution: 'normal',
      mean: baseParams.ebitdaGrowth || 0.08,
      stdDev: correlationAssumptions.ebitdaGrowthStdDev || 0.04,
      min: -0.20,
      max: 0.30,
      ...correlationAssumptions.ebitdaGrowth
    },
    exitMultiple: {
      distribution: 'normal',
      mean: baseParams.exitMultiple || 8.0,
      stdDev: correlationAssumptions.exitMultipleStdDev || 1.5,
      min: 4.0,
      max: 15.0,
      ...correlationAssumptions.exitMultiple
    },
    leverageRatio: {
      distribution: 'normal',
      mean: baseParams.leverageRatio || 5.0,
      stdDev: correlationAssumptions.leverageRatioStdDev || 0.8,
      min: 2.0,
      max: 8.0,
      ...correlationAssumptions.leverageRatio
    },
    interestRate: {
      distribution: 'normal',
      mean: baseParams.interestRate || 0.08,
      stdDev: correlationAssumptions.interestRateStdDev || 0.015,
      min: 0.04,
      max: 0.15,
      ...correlationAssumptions.interestRate
    }
  };
  
  // LBO valuation function
  const lboValuationFunction = (params) => {
    const years = baseParams.years || 5;
    const entryEBITDA = baseParams.entryEBITDA || 100;
    const entryEV = entryEBITDA * (baseParams.entryMultiple || 7.0);
    
    // Build EBITDA projections
    const ebitdaProjections = [];
    for (let year = 1; year <= years; year++) {
      ebitdaProjections.push(entryEBITDA * Math.pow(1 + params.ebitdaGrowth, year));
    }
    
    // Calculate debt structure
    const totalDebt = entryEBITDA * params.leverageRatio;
    const equity = entryEV - totalDebt;
    
    // Build simplified LBO inputs
    const lboInputs = {
      entryEV,
      years,
      exitYear: years,
      exitMultiple: params.exitMultiple,
      ebitda: ebitdaProjections,
      tranches: [{
        name: "Term Loan",
        opening: totalDebt,
        rate: params.interestRate,
        amortSchedule: "none",
        PIK: false
      }],
      taxRate: baseParams.taxRate || 0.25,
      capex: ebitdaProjections.map(e => e * (baseParams.capexRatio || 0.03)),
      minCash: baseParams.minCash || 10,
      sweep: true
    };
    
    try {
      const lboResult = lbo(lboInputs);
      
      return {
        irr: lboResult.returns.IRR,
        moic: lboResult.returns.MOIC,
        equityValue: lboResult.returns.equityFlows[lboResult.returns.equityFlows.length - 1],
        equityInvested: equity,
        exitEBITDA: ebitdaProjections[ebitdaProjections.length - 1],
        exitValue: ebitdaProjections[ebitdaProjections.length - 1] * params.exitMultiple,
        leverage: {
          entry: params.leverageRatio,
          exit: lboResult.covenants.leverage[lboResult.covenants.leverage.length - 1]
        },
        covenantBreaches: lboResult.covenants.leverageBreach.some(b => b) || 
                         lboResult.covenants.interestCoverageBreach.some(b => b),
        lboComponents: lboResult
      };
    } catch (error) {
      throw new Error(`LBO calculation failed: ${error.message}`);
    }
  };
  
  // LBO stress scenarios
  const defaultStressScenarios = [
    {
      name: "Severe Downturn",
      description: "Extended recession with EBITDA decline",
      parameters: {
        ebitdaGrowth: -0.15,
        exitMultiple: params.exitMultiple * 0.6,
        interestRate: params.interestRate + 0.03
      }
    },
    {
      name: "Multiple Compression",
      description: "Sector-wide multiple compression at exit",
      parameters: {
        exitMultiple: params.exitMultiple * 0.7
      }
    },
    {
      name: "High Leverage Stress",
      description: "Increased leverage with covenant pressure",
      parameters: {
        leverageRatio: params.leverageRatio * 1.3,
        ebitdaGrowth: params.ebitdaGrowth - 0.05
      }
    },
    {
      name: "Interest Rate Spike",
      description: "Sharp increase in financing costs",
      parameters: {
        interestRate: params.interestRate + 0.05
      }
    },
    ...stressScenarios
  ];
  
  // Run Monte Carlo simulation
  return runCorrelatedMonteCarloSimulation({
    baseParams,
    correlationMatrix,
    distributionParams,
    valuationFunction: lboValuationFunction,
    iterations,
    confidenceLevels,
    stressScenarios: defaultStressScenarios,
    policy
  });
}

/**
 * Generate correlation matrices for different industry sectors
 */
export function generateSectorCorrelationMatrix(sector = 'technology') {
  const correlationMatrices = {
    technology: [
      [1.00,  0.45, -0.25,  0.70,  0.20],
      [0.45,  1.00, -0.15,  0.35,  -0.10],
      [-0.25, -0.15,  1.00, -0.20,  0.05],
      [0.70,  0.35, -0.20,  1.00,  0.15],
      [0.20, -0.10,  0.05,  0.15,  1.00]
    ],
    healthcare: [
      [1.00,  0.25, -0.15,  0.50,  0.35],
      [0.25,  1.00, -0.05,  0.20,  0.10],
      [-0.15, -0.05,  1.00, -0.10,  0.15],
      [0.50,  0.20, -0.10,  1.00,  0.25],
      [0.35,  0.10,  0.15,  0.25,  1.00]
    ],
    industrials: [
      [1.00,  0.60, -0.35,  0.55,  0.40],
      [0.60,  1.00, -0.20,  0.40,  0.25],
      [-0.35, -0.20,  1.00, -0.25,  -0.05],
      [0.55,  0.40, -0.25,  1.00,  0.30],
      [0.40,  0.25, -0.05,  0.30,  1.00]
    ],
    'consumer-discretionary': [
      [1.00,  0.55, -0.30,  0.65,  0.15],
      [0.55,  1.00, -0.25,  0.45,  0.05],
      [-0.30, -0.25,  1.00, -0.35,  0.10],
      [0.65,  0.45, -0.35,  1.00,  0.10],
      [0.15,  0.05,  0.10,  0.10,  1.00]
    ],
    'consumer-staples': [
      [1.00,  0.20, -0.10,  0.30,  0.05],
      [0.20,  1.00, -0.05,  0.15,  -0.05],
      [-0.10, -0.05,  1.00, -0.05,  0.05],
      [0.30,  0.15, -0.05,  1.00,  0.05],
      [0.05, -0.05,  0.05,  0.05,  1.00]
    ]
  };
  
  return correlationMatrices[sector] || correlationMatrices.technology;
}

/**
 * Risk-adjusted valuation metrics
 */
export function calculateRiskAdjustedMetrics(riskAnalysisResult) {
  const { analytics } = riskAnalysisResult;
  
  if (!analytics['Enterprise Value'] && !analytics['Equity Value']) {
    throw new Error("Required valuation metrics not found in risk analysis result");
  }
  
  const enterpriseValue = analytics['Enterprise Value'];
  const equityValue = analytics['Equity Value'] || analytics['Enterprise Value'];
  
  // Calculate risk-adjusted NPV using certainty equivalent approach
  const riskPremium = 0.02; // 2% risk premium
  const riskFreeRate = 0.03; // 3% risk-free rate
  const riskAdjustedRate = riskFreeRate + riskPremium + (equityValue.stdDev / equityValue.mean);
  
  const riskAdjustedNPV = equityValue.mean * Math.exp(-riskAdjustedRate);
  
  // Calculate Value-at-Risk based downside protection
  const var95 = equityValue.valueAtRisk.var_95;
  const downsideProtection = (equityValue.mean - var95) / equityValue.mean;
  
  // Calculate probability of loss
  const probabilityOfLoss = calculateProbabilityOfLoss(equityValue);
  
  // Risk-Return Efficiency Ratio
  const sharpeRatio = (equityValue.mean - riskFreeRate * equityValue.mean) / equityValue.stdDev;
  
  return {
    riskAdjustedNPV: round(riskAdjustedNPV, 2),
    downsideProtection: round(downsideProtection, 4),
    probabilityOfLoss: round(probabilityOfLoss, 4),
    sharpeRatio: round(sharpeRatio, 4),
    riskPremium: round(riskPremium, 4),
    coefficientOfVariation: round(equityValue.stdDev / equityValue.mean, 4),
    expectedShortfall95: equityValue.expectedShortfall.es_95,
    confidenceIntervals: equityValue.confidenceIntervals
  };
}

function calculateProbabilityOfLoss(valueDistribution) {
  // Approximate probability of loss assuming normal distribution
  const mean = valueDistribution.mean;
  const stdDev = valueDistribution.stdDev;
  
  if (stdDev === 0) return 0;
  
  // Z-score for zero value
  const zScore = -mean / stdDev;
  
  // Approximate cumulative normal distribution
  return 0.5 * (1 + erf(zScore / Math.sqrt(2)));
}

function erf(x) {
  // Approximation of error function (same as in monteCarloEngine.js)
  const a1 =  0.254829592;
  const a2 = -0.284496736;
  const a3 =  1.421413741;
  const a4 = -1.453152027;
  const a5 =  1.061405429;
  const p  =  0.3275911;
  
  const sign = x >= 0 ? 1 : -1;
  x = Math.abs(x);
  
  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  
  return sign * y;
}

export default {
  analyzeDCFRisk,
  analyzeLBORisk,
  generateSectorCorrelationMatrix,
  calculateRiskAdjustedMetrics
};