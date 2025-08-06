/**
 * Advanced Monte Carlo Risk Analytics Engine
 * Institutional-grade risk modeling with correlation matrices and scenario generation
 * 
 * Features:
 * - Correlated random variable generation using Cholesky decomposition
 * - Multi-variate normal distributions with custom correlation matrices
 * - Stress testing and scenario analysis
 * - Value-at-Risk and Expected Shortfall calculations
 * - Parameter sensitivity and attribution analysis
 */

import { round, makePolicy } from "../valuation-core/policy.js";

/**
 * Generate correlated random variables using Cholesky decomposition
 * @param {number[][]} correlationMatrix - Symmetric correlation matrix
 * @param {number} samples - Number of samples to generate
 * @returns {number[][]} Array of correlated random samples
 */
export function generateCorrelatedVariables(correlationMatrix, samples = 1000) {
  const n = correlationMatrix.length;
  
  // Validate correlation matrix
  if (!isValidCorrelationMatrix(correlationMatrix)) {
    throw new Error("Invalid correlation matrix provided");
  }
  
  // Cholesky decomposition
  const L = choleskyDecomposition(correlationMatrix);
  
  // Generate independent normal random variables
  const independentSamples = [];
  for (let i = 0; i < samples; i++) {
    const sample = [];
    for (let j = 0; j < n; j++) {
      sample.push(boxMullerTransform());
    }
    independentSamples.push(sample);
  }
  
  // Transform to correlated variables
  const correlatedSamples = [];
  for (let i = 0; i < samples; i++) {
    const correlatedSample = [];
    for (let row = 0; row < n; row++) {
      let sum = 0;
      for (let col = 0; col <= row; col++) {
        sum += L[row][col] * independentSamples[i][col];
      }
      correlatedSample.push(sum);
    }
    correlatedSamples.push(correlatedSample);
  }
  
  return correlatedSamples;
}

/**
 * Advanced Monte Carlo simulation with correlation modeling
 * @param {Object} params - Simulation parameters
 * @returns {Object} Comprehensive risk analytics
 */
export function runCorrelatedMonteCarloSimulation({
  baseParams,
  correlationMatrix,
  distributionParams,
  valuationFunction,
  iterations = 10000,
  confidenceLevels = [0.95, 0.99],
  stressScenarios = [],
  policy
}) {
  const p = makePolicy(policy);
  const startTime = Date.now();
  
  // Validate inputs
  if (!baseParams || !correlationMatrix || !distributionParams || !valuationFunction) {
    throw new Error("Missing required parameters for Monte Carlo simulation");
  }
  
  const numVariables = Object.keys(distributionParams).length;
  if (correlationMatrix.length !== numVariables) {
    throw new Error("Correlation matrix dimension mismatch");
  }
  
  // Generate correlated random variables
  console.log(`Generating ${iterations} correlated samples...`);
  const correlatedSamples = generateCorrelatedVariables(correlationMatrix, iterations);
  
  // Map variables to their positions
  const variableNames = Object.keys(distributionParams);
  const results = [];
  const scenarioResults = {};
  
  // Initialize progress tracking
  let processedSamples = 0;
  const batchSize = Math.min(1000, iterations);
  
  // Run simulation
  for (let batch = 0; batch < Math.ceil(iterations / batchSize); batch++) {
    const batchStart = batch * batchSize;
    const batchEnd = Math.min((batch + 1) * batchSize, iterations);
    const batchResults = [];
    
    for (let i = batchStart; i < batchEnd; i++) {
      const simulationParams = { ...baseParams };
      const sample = correlatedSamples[i];
      
      // Transform standard normal variables to parameter distributions
      for (let j = 0; j < variableNames.length; j++) {
        const varName = variableNames[j];
        const distParams = distributionParams[varName];
        const standardNormal = sample[j];
        
        // Transform based on distribution type
        let transformedValue;
        switch (distParams.distribution) {
          case 'normal':
            transformedValue = distParams.mean + distParams.stdDev * standardNormal;
            break;
          case 'lognormal':
            const normalValue = Math.log(distParams.mean) - 0.5 * Math.log(1 + Math.pow(distParams.stdDev / distParams.mean, 2));
            const normalStdDev = Math.sqrt(Math.log(1 + Math.pow(distParams.stdDev / distParams.mean, 2)));
            transformedValue = Math.exp(normalValue + normalStdDev * standardNormal);
            break;
          case 'triangular':
            transformedValue = triangularTransform(standardNormal, distParams.min, distParams.mode, distParams.max);
            break;
          case 'beta':
            transformedValue = betaTransform(standardNormal, distParams.alpha, distParams.beta, distParams.min, distParams.max);
            break;
          default:
            transformedValue = distParams.mean + distParams.stdDev * standardNormal;
        }
        
        // Apply bounds if specified
        if (distParams.min !== undefined) {
          transformedValue = Math.max(transformedValue, distParams.min);
        }
        if (distParams.max !== undefined) {
          transformedValue = Math.min(transformedValue, distParams.max);
        }
        
        simulationParams[varName] = transformedValue;
      }
      
      try {
        // Run valuation with simulated parameters
        const valuationResult = valuationFunction(simulationParams);
        batchResults.push({
          iteration: i,
          params: { ...simulationParams },
          result: valuationResult,
          timestamp: Date.now()
        });
      } catch (error) {
        console.warn(`Valuation failed for iteration ${i}:`, error.message);
        batchResults.push({
          iteration: i,
          params: { ...simulationParams },
          result: null,
          error: error.message
        });
      }
    }
    
    results.push(...batchResults);
    processedSamples += batchResults.length;
    
    // Log progress
    if (batch % 10 === 0) {
      console.log(`Processed ${processedSamples}/${iterations} samples (${(processedSamples/iterations*100).toFixed(1)}%)`);
    }
  }
  
  // Filter successful results
  const validResults = results.filter(r => r.result !== null);
  const successRate = validResults.length / results.length;
  
  if (validResults.length < iterations * 0.8) {
    console.warn(`Low success rate: ${(successRate * 100).toFixed(1)}% of simulations succeeded`);
  }
  
  // Extract key metrics for analysis
  const extractMetric = (result, metricPath) => {
    const keys = metricPath.split('.');
    let value = result;
    for (const key of keys) {
      value = value?.[key];
      if (value === undefined) return null;
    }
    return typeof value === 'number' && isFinite(value) ? value : null;
  };
  
  // Define key metrics to analyze
  const metricsToAnalyze = [
    { name: 'Enterprise Value', path: 'enterpriseValue' },
    { name: 'Equity Value', path: 'equityValue' },
    { name: 'IRR', path: 'irr' },
    { name: 'MOIC', path: 'moic' },
    { name: 'Net Present Value', path: 'npv' }
  ];
  
  const analytics = {};
  
  // Calculate statistics for each metric
  for (const metric of metricsToAnalyze) {
    const values = validResults
      .map(r => extractMetric(r.result, metric.path))
      .filter(v => v !== null)
      .sort((a, b) => a - b);
    
    if (values.length === 0) continue;
    
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const skewness = calculateSkewness(values, mean, stdDev);
    const kurtosis = calculateKurtosis(values, mean, stdDev);
    
    // Calculate percentiles
    const percentiles = {};
    const percentilePoints = [1, 5, 10, 25, 50, 75, 90, 95, 99];
    for (const p of percentilePoints) {
      const index = Math.floor((p / 100) * values.length);
      percentiles[`p${p}`] = values[Math.min(index, values.length - 1)];
    }
    
    // Calculate VaR and ES
    const valueAtRisk = {};
    const expectedShortfall = {};
    for (const cl of confidenceLevels) {
      const varIndex = Math.floor((1 - cl) * values.length);
      const varValue = values[Math.max(0, varIndex - 1)];
      valueAtRisk[`var_${(cl * 100).toFixed(0)}`] = varValue;
      
      // Expected Shortfall (average of values below VaR)
      const tailValues = values.slice(0, varIndex);
      const esValue = tailValues.length > 0 
        ? tailValues.reduce((sum, v) => sum + v, 0) / tailValues.length 
        : varValue;
      expectedShortfall[`es_${(cl * 100).toFixed(0)}`] = esValue;
    }
    
    analytics[metric.name] = {
      mean: round(mean, p.precision.internal),
      median: round(percentiles.p50, p.precision.internal),
      stdDev: round(stdDev, p.precision.internal),
      skewness: round(skewness, 4),
      kurtosis: round(kurtosis, 4),
      min: round(values[0], p.precision.internal),
      max: round(values[values.length - 1], p.precision.internal),
      percentiles,
      valueAtRisk,
      expectedShortfall,
      confidenceIntervals: calculateConfidenceIntervals(values, confidenceLevels)
    };
  }
  
  // Run stress scenarios if provided
  for (const scenario of stressScenarios) {
    console.log(`Running stress scenario: ${scenario.name}`);
    const stressParams = { ...baseParams, ...scenario.parameters };
    try {
      const stressResult = valuationFunction(stressParams);
      scenarioResults[scenario.name] = {
        parameters: stressParams,
        result: stressResult,
        description: scenario.description || ''
      };
    } catch (error) {
      scenarioResults[scenario.name] = {
        parameters: stressParams,
        error: error.message,
        description: scenario.description || ''
      };
    }
  }
  
  // Calculate parameter sensitivities
  const sensitivities = calculateParameterSensitivities(validResults, variableNames, metricsToAnalyze);
  
  const executionTime = Date.now() - startTime;
  
  return {
    summary: {
      totalIterations: iterations,
      successfulIterations: validResults.length,
      successRate: round(successRate, 4),
      executionTimeMs: executionTime,
      variablesSimulated: variableNames,
      correlationMatrix
    },
    analytics,
    sensitivities,
    stressScenarios: scenarioResults,
    rawResults: validResults, // Include for further analysis if needed
    metadata: {
      timestamp: new Date().toISOString(),
      policy: p
    }
  };
}

/**
 * Calculate parameter sensitivities using regression analysis
 */
function calculateParameterSensitivities(results, variableNames, metrics) {
  const sensitivities = {};
  
  for (const metric of metrics) {
    const metricValues = results.map(r => {
      const keys = metric.path.split('.');
      let value = r.result;
      for (const key of keys) {
        value = value?.[key];
        if (value === undefined) return null;
      }
      return typeof value === 'number' && isFinite(value) ? value : null;
    }).filter(v => v !== null);
    
    if (metricValues.length === 0) continue;
    
    const paramSensitivities = {};
    
    for (const varName of variableNames) {
      const paramValues = results.map(r => r.params[varName]).filter(v => v !== null && isFinite(v));
      
      if (paramValues.length !== metricValues.length) continue;
      
      // Calculate linear correlation
      const correlation = calculateCorrelation(paramValues, metricValues);
      
      // Calculate beta (sensitivity coefficient)
      const paramMean = paramValues.reduce((sum, v) => sum + v, 0) / paramValues.length;
      const metricMean = metricValues.reduce((sum, v) => sum + v, 0) / metricValues.length;
      
      const numerator = paramValues.reduce((sum, p, i) => 
        sum + (p - paramMean) * (metricValues[i] - metricMean), 0);
      const denominator = paramValues.reduce((sum, p) => sum + Math.pow(p - paramMean, 2), 0);
      
      const beta = denominator !== 0 ? numerator / denominator : 0;
      
      paramSensitivities[varName] = {
        correlation: round(correlation, 4),
        beta: round(beta, 6),
        elasticity: paramMean !== 0 && metricMean !== 0 ? round((beta * paramMean) / metricMean, 4) : 0
      };
    }
    
    sensitivities[metric.name] = paramSensitivities;
  }
  
  return sensitivities;
}

// Utility functions

function isValidCorrelationMatrix(matrix) {
  const n = matrix.length;
  if (n === 0) return false;
  
  for (let i = 0; i < n; i++) {
    if (matrix[i].length !== n) return false;
    if (Math.abs(matrix[i][i] - 1) > 1e-10) return false;
    for (let j = 0; j < n; j++) {
      if (Math.abs(matrix[i][j] - matrix[j][i]) > 1e-10) return false;
      if (Math.abs(matrix[i][j]) > 1) return false;
    }
  }
  return true;
}

function choleskyDecomposition(matrix) {
  const n = matrix.length;
  const L = Array(n).fill().map(() => Array(n).fill(0));
  
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      if (i === j) {
        let sum = 0;
        for (let k = 0; k < j; k++) {
          sum += L[j][k] * L[j][k];
        }
        L[i][j] = Math.sqrt(matrix[i][i] - sum);
      } else {
        let sum = 0;
        for (let k = 0; k < j; k++) {
          sum += L[i][k] * L[j][k];
        }
        L[i][j] = (matrix[i][j] - sum) / L[j][j];
      }
    }
  }
  
  return L;
}

function boxMullerTransform() {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return z0;
}

function triangularTransform(standardNormal, min, mode, max) {
  // Convert standard normal to uniform
  const u = 0.5 * (1 + erf(standardNormal / Math.sqrt(2)));
  
  // Transform uniform to triangular
  const fc = (mode - min) / (max - min);
  if (u < fc) {
    return min + Math.sqrt(u * (max - min) * (mode - min));
  } else {
    return max - Math.sqrt((1 - u) * (max - min) * (max - mode));
  }
}

function betaTransform(standardNormal, alpha, beta, min = 0, max = 1) {
  // This is a simplified approximation - for production use, implement proper inverse beta CDF
  const u = 0.5 * (1 + erf(standardNormal / Math.sqrt(2)));
  return min + (max - min) * u; // Placeholder - should use inverse beta function
}

function erf(x) {
  // Approximation of error function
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

function calculateSkewness(values, mean, stdDev) {
  const n = values.length;
  const sum = values.reduce((acc, v) => acc + Math.pow((v - mean) / stdDev, 3), 0);
  return sum / n;
}

function calculateKurtosis(values, mean, stdDev) {
  const n = values.length;
  const sum = values.reduce((acc, v) => acc + Math.pow((v - mean) / stdDev, 4), 0);
  return (sum / n) - 3; // Excess kurtosis
}

function calculateConfidenceIntervals(values, confidenceLevels) {
  const intervals = {};
  const n = values.length;
  const mean = values.reduce((sum, v) => sum + v, 0) / n;
  const stdDev = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / n);
  const stdError = stdDev / Math.sqrt(n);
  
  for (const cl of confidenceLevels) {
    const zScore = getZScore(cl);
    const margin = zScore * stdError;
    intervals[`ci_${(cl * 100).toFixed(0)}`] = {
      lower: mean - margin,
      upper: mean + margin
    };
  }
  
  return intervals;
}

function getZScore(confidenceLevel) {
  // Approximate z-scores for common confidence levels
  const zScores = {
    0.90: 1.645,
    0.95: 1.96,
    0.99: 2.576
  };
  return zScores[confidenceLevel] || 1.96;
}

function calculateCorrelation(x, y) {
  const n = Math.min(x.length, y.length);
  if (n === 0) return 0;
  
  const meanX = x.reduce((sum, v) => sum + v, 0) / n;
  const meanY = y.reduce((sum, v) => sum + v, 0) / n;
  
  let numerator = 0;
  let sumXSquared = 0;
  let sumYSquared = 0;
  
  for (let i = 0; i < n; i++) {
    const deltaX = x[i] - meanX;
    const deltaY = y[i] - meanY;
    numerator += deltaX * deltaY;
    sumXSquared += deltaX * deltaX;
    sumYSquared += deltaY * deltaY;
  }
  
  const denominator = Math.sqrt(sumXSquared * sumYSquared);
  return denominator !== 0 ? numerator / denominator : 0;
}

export default {
  generateCorrelatedVariables,
  runCorrelatedMonteCarloSimulation
};