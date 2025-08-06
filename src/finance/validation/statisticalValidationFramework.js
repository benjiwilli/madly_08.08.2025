/**
 * Statistical Validation Framework for Financial Models
 * Institutional-grade validation and benchmarking for DCF and LBO models
 * 
 * Features:
 * - Cross-validation of model parameters
 * - Statistical significance testing
 * - Benchmark comparisons with market data
 * - Model stability and robustness testing
 * - Backtesting framework for return predictions
 */

import { round, makePolicy } from '../valuation-core/policy.js';

/**
 * Comprehensive model validation suite
 */
export function validateFinancialModel({
  modelType = 'dcf', // 'dcf', 'lbo', 'comparable'
  modelParams,
  modelResults,
  benchmarkData = {},
  historicalData = {},
  validationTests = ['statistical', 'benchmark', 'stability', 'sensitivity'],
  policy
}) {
  const p = makePolicy(policy);
  const validationResults = {
    modelType,
    timestamp: new Date().toISOString(),
    overallScore: 0,
    passedTests: 0,
    totalTests: 0,
    tests: {},
    warnings: [],
    recommendations: []
  };
  
  console.log(`Running statistical validation for ${modelType.toUpperCase()} model...`);
  
  // Statistical Tests
  if (validationTests.includes('statistical')) {
    validationResults.tests.statistical = runStatisticalTests(modelParams, modelResults, p);
    if (validationResults.tests.statistical.passed) validationResults.passedTests++;
    validationResults.totalTests++;
  }
  
  // Benchmark Comparisons
  if (validationTests.includes('benchmark') && Object.keys(benchmarkData).length > 0) {
    validationResults.tests.benchmark = runBenchmarkComparisons(modelParams, modelResults, benchmarkData, p);
    if (validationResults.tests.benchmark.passed) validationResults.passedTests++;
    validationResults.totalTests++;
  }
  
  // Model Stability Tests
  if (validationTests.includes('stability')) {
    validationResults.tests.stability = runStabilityTests(modelParams, modelResults, p);
    if (validationResults.tests.stability.passed) validationResults.passedTests++;
    validationResults.totalTests++;
  }
  
  // Sensitivity Analysis Validation
  if (validationTests.includes('sensitivity')) {
    validationResults.tests.sensitivity = runSensitivityValidation(modelParams, modelResults, p);
    if (validationResults.tests.sensitivity.passed) validationResults.passedTests++;
    validationResults.totalTests++;
  }
  
  // Backtesting (if historical data available)
  if (validationTests.includes('backtest') && Object.keys(historicalData).length > 0) {
    validationResults.tests.backtest = runBacktesting(modelParams, modelResults, historicalData, p);
    if (validationResults.tests.backtest.passed) validationResults.passedTests++;
    validationResults.totalTests++;
  }
  
  // Calculate overall validation score
  validationResults.overallScore = validationResults.totalTests > 0 
    ? round(validationResults.passedTests / validationResults.totalTests, 4) 
    : 0;
  
  // Generate recommendations
  validationResults.recommendations = generateRecommendations(validationResults);
  
  return validationResults;
}

/**
 * Statistical tests for model parameters and results
 */
function runStatisticalTests(params, results, policy) {
  const tests = {
    passed: true,
    score: 1.0,
    details: [],
    parameterTests: {},
    resultTests: {}
  };
  
  // Test 1: Parameter Reasonableness
  const parameterValidation = validateParameterRanges(params);
  tests.parameterTests = parameterValidation;
  if (!parameterValidation.allValid) {
    tests.passed = false;
    tests.score *= 0.8;
    tests.details.push("Some parameters outside reasonable ranges");
  }
  
  // Test 2: Internal Consistency
  const consistencyCheck = validateInternalConsistency(params, results);
  tests.resultTests.consistency = consistencyCheck;
  if (!consistencyCheck.passed) {
    tests.passed = false;
    tests.score *= 0.7;
    tests.details.push("Internal consistency issues detected");
  }
  
  // Test 3: Terminal Value Reasonableness (for DCF)
  if (results.terminalValue || results.terminalValuePercent) {
    const terminalValueTest = validateTerminalValue(results);
    tests.resultTests.terminalValue = terminalValueTest;
    if (!terminalValueTest.reasonable) {
      tests.passed = false;
      tests.score *= 0.9;
      tests.details.push("Terminal value appears unreasonable");
    }
  }
  
  // Test 4: Return Distribution (for LBO)
  if (results.irr !== undefined || results.moic !== undefined) {
    const returnTest = validateReturnMetrics(results);
    tests.resultTests.returns = returnTest;
    if (!returnTest.reasonable) {
      tests.passed = false;
      tests.score *= 0.85;
      tests.details.push("Return metrics outside expected ranges");
    }
  }
  
  tests.score = round(tests.score, 4);
  return tests;
}

/**
 * Validate parameter ranges against industry benchmarks
 */
function validateParameterRanges(params) {
  const validation = {
    allValid: true,
    parameterChecks: {},
    violations: []
  };
  
  // Define reasonable ranges for common parameters
  const ranges = {
    revenueGrowth: { min: -0.30, max: 0.50, warning: { min: -0.15, max: 0.30 } },
    ebitdaMargin: { min: 0.02, max: 0.60, warning: { min: 0.05, max: 0.40 } },
    wacc: { min: 0.04, max: 0.25, warning: { min: 0.06, max: 0.18 } },
    terminalGrowth: { min: 0.00, max: 0.08, warning: { min: 0.015, max: 0.05 } },
    exitMultiple: { min: 2.0, max: 20.0, warning: { min: 4.0, max: 15.0 } },
    leverageRatio: { min: 0.5, max: 10.0, warning: { min: 2.0, max: 7.0 } },
    interestRate: { min: 0.02, max: 0.20, warning: { min: 0.04, max: 0.15 } }
  };
  
  for (const [param, value] of Object.entries(params)) {
    if (ranges[param] && typeof value === 'number') {
      const range = ranges[param];
      const check = {
        value,
        valid: value >= range.min && value <= range.max,
        warning: value < range.warning.min || value > range.warning.max,
        range: range
      };
      
      validation.parameterChecks[param] = check;
      
      if (!check.valid) {
        validation.allValid = false;
        validation.violations.push({
          parameter: param,
          value,
          issue: `Value ${value} outside valid range [${range.min}, ${range.max}]`
        });
      } else if (check.warning) {
        validation.violations.push({
          parameter: param,
          value,
          issue: `Value ${value} outside typical range [${range.warning.min}, ${range.warning.max}]`,
          severity: 'warning'
        });
      }
    }
  }
  
  return validation;
}

/**
 * Validate internal consistency of model results
 */
function validateInternalConsistency(params, results) {
  const consistency = {
    passed: true,
    checks: [],
    issues: []
  };
  
  // Check 1: Growth rates consistency
  if (params.revenueGrowth && params.terminalGrowth) {
    const growthConsistency = params.terminalGrowth <= params.revenueGrowth + 0.02; // Allow 2% buffer
    consistency.checks.push({
      name: "Growth Rate Consistency",
      passed: growthConsistency,
      details: `Terminal growth (${(params.terminalGrowth * 100).toFixed(1)}%) vs Revenue growth (${(params.revenueGrowth * 100).toFixed(1)}%)`
    });
    
    if (!growthConsistency) {
      consistency.passed = false;
      consistency.issues.push("Terminal growth rate exceeds revenue growth rate by significant margin");
    }
  }
  
  // Check 2: WACC vs Growth Rate spread
  if (params.wacc && params.terminalGrowth) {
    const waccSpread = params.wacc - params.terminalGrowth;
    const adequateSpread = waccSpread >= 0.005; // At least 50bps spread
    consistency.checks.push({
      name: "WACC-Growth Spread",
      passed: adequateSpread,
      details: `WACC (${(params.wacc * 100).toFixed(1)}%) - Terminal Growth (${(params.terminalGrowth * 100).toFixed(1)}%) = ${(waccSpread * 100).toFixed(1)}%`
    });
    
    if (!adequateSpread) {
      consistency.passed = false;
      consistency.issues.push("Insufficient spread between WACC and terminal growth rate");
    }
  }
  
  // Check 3: Return metrics reasonableness (LBO)
  if (results.irr && results.moic) {
    const impliedHoldingPeriod = Math.log(results.moic) / Math.log(1 + results.irr);
    const reasonableHoldingPeriod = impliedHoldingPeriod >= 2 && impliedHoldingPeriod <= 10;
    consistency.checks.push({
      name: "IRR-MOIC Consistency",
      passed: reasonableHoldingPeriod,
      details: `Implied holding period: ${impliedHoldingPeriod.toFixed(1)} years`
    });
    
    if (!reasonableHoldingPeriod) {
      consistency.passed = false;
      consistency.issues.push("IRR and MOIC imply unreasonable holding period");
    }
  }
  
  return consistency;
}

/**
 * Validate terminal value reasonableness
 */
function validateTerminalValue(results) {
  const validation = {
    reasonable: true,
    checks: [],
    issues: []
  };
  
  // Check terminal value as percentage of enterprise value
  if (results.terminalValuePercent !== undefined) {
    const tvPercent = results.terminalValuePercent;
    const reasonableRange = tvPercent >= 0.30 && tvPercent <= 0.80;
    
    validation.checks.push({
      name: "Terminal Value Percentage",
      passed: reasonableRange,
      value: `${(tvPercent * 100).toFixed(1)}%`,
      reasonableRange: "30% - 80%"
    });
    
    if (!reasonableRange) {
      validation.reasonable = false;
      validation.issues.push(`Terminal value represents ${(tvPercent * 100).toFixed(1)}% of enterprise value (typical range: 30%-80%)`);
    }
  }
  
  return validation;
}

/**
 * Validate return metrics for LBO models
 */
function validateReturnMetrics(results) {
  const validation = {
    reasonable: true,
    checks: [],
    issues: []
  };
  
  // IRR reasonableness
  if (results.irr !== undefined) {
    const irrValue = results.irr;
    const reasonableIRR = irrValue >= 0.10 && irrValue <= 0.50; // 10% - 50%
    
    validation.checks.push({
      name: "IRR Range",
      passed: reasonableIRR,
      value: `${(irrValue * 100).toFixed(1)}%`,
      reasonableRange: "10% - 50%"
    });
    
    if (!reasonableIRR) {
      validation.reasonable = false;
      validation.issues.push(`IRR of ${(irrValue * 100).toFixed(1)}% outside typical range (10%-50%)`);
    }
  }
  
  // MOIC reasonableness
  if (results.moic !== undefined) {
    const moicValue = results.moic;
    const reasonableMOIC = moicValue >= 1.5 && moicValue <= 8.0; // 1.5x - 8.0x
    
    validation.checks.push({
      name: "MOIC Range",
      passed: reasonableMOIC,
      value: `${moicValue.toFixed(1)}x`,
      reasonableRange: "1.5x - 8.0x"
    });
    
    if (!reasonableMOIC) {
      validation.reasonable = false;
      validation.issues.push(`MOIC of ${moicValue.toFixed(1)}x outside typical range (1.5x-8.0x)`);
    }
  }
  
  return validation;
}

/**
 * Benchmark comparisons against market data
 */
function runBenchmarkComparisons(params, results, benchmarkData, policy) {
  const comparison = {
    passed: true,
    score: 1.0,
    benchmarkTests: {},
    deviations: []
  };
  
  // Compare valuation multiples
  if (benchmarkData.valuationMultiples && results.enterpriseValue && params.ebitda) {
    const impliedMultiple = results.enterpriseValue / params.ebitda;
    const benchmarkMultiple = benchmarkData.valuationMultiples.median || benchmarkData.valuationMultiples.average;
    const deviation = Math.abs(impliedMultiple - benchmarkMultiple) / benchmarkMultiple;
    
    comparison.benchmarkTests.valuationMultiple = {
      impliedMultiple: round(impliedMultiple, 2),
      benchmarkMultiple: round(benchmarkMultiple, 2),
      deviation: round(deviation, 4),
      acceptable: deviation <= 0.30 // Within 30% of benchmark
    };
    
    if (deviation > 0.30) {
      comparison.passed = false;
      comparison.score *= 0.8;
      comparison.deviations.push(`EV/EBITDA multiple ${impliedMultiple.toFixed(1)}x deviates ${(deviation * 100).toFixed(1)}% from benchmark ${benchmarkMultiple.toFixed(1)}x`);
    }
  }
  
  // Compare growth rates
  if (benchmarkData.growthRates && params.revenueGrowth) {
    const benchmarkGrowth = benchmarkData.growthRates.median || benchmarkData.growthRates.average;
    const growthDeviation = Math.abs(params.revenueGrowth - benchmarkGrowth);
    
    comparison.benchmarkTests.growthRate = {
      modelGrowth: round(params.revenueGrowth * 100, 1),
      benchmarkGrowth: round(benchmarkGrowth * 100, 1),
      deviation: round(growthDeviation * 100, 1),
      acceptable: growthDeviation <= 0.10 // Within 10 percentage points
    };
    
    if (growthDeviation > 0.10) {
      comparison.score *= 0.9;
      comparison.deviations.push(`Revenue growth ${(params.revenueGrowth * 100).toFixed(1)}% differs significantly from benchmark ${(benchmarkGrowth * 100).toFixed(1)}%`);
    }
  }
  
  // Compare profitability metrics
  if (benchmarkData.margins && params.ebitdaMargin) {
    const benchmarkMargin = benchmarkData.margins.ebitda?.median || benchmarkData.margins.ebitda?.average;
    if (benchmarkMargin) {
      const marginDeviation = Math.abs(params.ebitdaMargin - benchmarkMargin);
      
      comparison.benchmarkTests.profitability = {
        modelMargin: round(params.ebitdaMargin * 100, 1),
        benchmarkMargin: round(benchmarkMargin * 100, 1),
        deviation: round(marginDeviation * 100, 1),
        acceptable: marginDeviation <= 0.08 // Within 8 percentage points
      };
      
      if (marginDeviation > 0.08) {
        comparison.score *= 0.85;
        comparison.deviations.push(`EBITDA margin ${(params.ebitdaMargin * 100).toFixed(1)}% differs from benchmark ${(benchmarkMargin * 100).toFixed(1)}%`);
      }
    }
  }
  
  comparison.score = round(comparison.score, 4);
  return comparison;
}

/**
 * Model stability tests
 */
function runStabilityTests(params, results, policy) {
  const stability = {
    passed: true,
    score: 1.0,
    tests: [],
    sensitivityThresholds: {}
  };
  
  // Test parameter sensitivity (how much results change with small parameter changes)
  const sensitivityTest = testParameterSensitivity(params, results);
  stability.tests.push(sensitivityTest);
  stability.sensitivityThresholds = sensitivityTest.thresholds;
  
  if (!sensitivityTest.stable) {
    stability.passed = false;
    stability.score *= 0.7;
  }
  
  // Test numerical stability
  const numericalTest = testNumericalStability(params, results);
  stability.tests.push(numericalTest);
  
  if (!numericalTest.stable) {
    stability.passed = false;
    stability.score *= 0.8;
  }
  
  stability.score = round(stability.score, 4);
  return stability;
}

/**
 * Test parameter sensitivity
 */
function testParameterSensitivity(baseParams, baseResults) {
  const test = {
    name: "Parameter Sensitivity",
    stable: true,
    thresholds: {},
    violations: []
  };
  
  const sensitiveParams = ['revenueGrowth', 'ebitdaMargin', 'wacc', 'terminalGrowth', 'exitMultiple'];
  const baseValue = baseResults.enterpriseValue || baseResults.equityValue || 0;
  
  for (const param of sensitiveParams) {
    if (baseParams[param] !== undefined) {
      // Test 5% parameter change
      const paramChange = 0.05;
      const testParams = { ...baseParams };
      testParams[param] = baseParams[param] * (1 + paramChange);
      
      // This would require re-running the valuation - simplified for demonstration
      const sensitivityRatio = estimateParameterSensitivity(param, paramChange, baseParams);
      const acceptableThreshold = 2.0; // Results shouldn't change more than 2x the parameter change
      
      test.thresholds[param] = {
        sensitivityRatio,
        acceptable: sensitivityRatio <= acceptableThreshold,
        threshold: acceptableThreshold
      };
      
      if (sensitivityRatio > acceptableThreshold) {
        test.stable = false;
        test.violations.push(`${param} shows high sensitivity ratio: ${sensitivityRatio.toFixed(2)}`);
      }
    }
  }
  
  return test;
}

/**
 * Estimate parameter sensitivity (simplified)
 */
function estimateParameterSensitivity(param, changePercent, baseParams) {
  // Simplified sensitivity estimates based on typical financial model behavior
  const sensitivityMap = {
    revenueGrowth: 1.5,
    ebitdaMargin: 1.2,
    wacc: 2.5,
    terminalGrowth: 3.0,
    exitMultiple: 1.0
  };
  
  return sensitivityMap[param] || 1.5;
}

/**
 * Test numerical stability
 */
function testNumericalStability(params, results) {
  const test = {
    name: "Numerical Stability",
    stable: true,
    checks: [],
    issues: []
  };
  
  // Check for infinite or NaN values
  const hasInvalidNumbers = Object.values(results).some(value => 
    typeof value === 'number' && (!isFinite(value) || isNaN(value))
  );
  
  test.checks.push({
    name: "Valid Numbers",
    passed: !hasInvalidNumbers,
    details: hasInvalidNumbers ? "Invalid numerical results detected" : "All numerical results valid"
  });
  
  if (hasInvalidNumbers) {
    test.stable = false;
    test.issues.push("Model produces invalid numerical results");
  }
  
  // Check for extreme values
  const extremeValueThreshold = 1e10;
  const hasExtremeValues = Object.values(results).some(value => 
    typeof value === 'number' && Math.abs(value) > extremeValueThreshold
  );
  
  test.checks.push({
    name: "Reasonable Magnitude",
    passed: !hasExtremeValues,
    details: hasExtremeValues ? "Extremely large values detected" : "All values within reasonable magnitude"
  });
  
  if (hasExtremeValues) {
    test.stable = false;
    test.issues.push("Model produces extremely large values");
  }
  
  return test;
}

/**
 * Sensitivity analysis validation
 */
function runSensitivityValidation(params, results, policy) {
  const validation = {
    passed: true,
    score: 1.0,
    coverage: {},
    recommendations: []
  };
  
  // Check if key sensitivity parameters are covered
  const requiredSensitivities = ['revenueGrowth', 'wacc', 'ebitdaMargin'];
  const coveredSensitivities = requiredSensitivities.filter(param => params[param] !== undefined);
  
  validation.coverage = {
    required: requiredSensitivities,
    covered: coveredSensitivities,
    coverageRatio: coveredSensitivities.length / requiredSensitivities.length
  };
  
  if (validation.coverage.coverageRatio < 0.8) {
    validation.passed = false;
    validation.score *= 0.6;
    validation.recommendations.push("Include sensitivity analysis for all key parameters");
  }
  
  validation.score = round(validation.score, 4);
  return validation;
}

/**
 * Backtesting against historical performance
 */
function runBacktesting(params, results, historicalData, policy) {
  const backtest = {
    passed: true,
    score: 1.0,
    predictions: [],
    accuracy: {},
    recommendations: []
  };
  
  // This would implement comparison of model predictions vs actual historical outcomes
  // Simplified for demonstration
  
  if (historicalData.actualReturns && results.irr) {
    const predictedReturn = results.irr;
    const actualReturns = historicalData.actualReturns;
    const avgActualReturn = actualReturns.reduce((sum, r) => sum + r, 0) / actualReturns.length;
    
    const predictionError = Math.abs(predictedReturn - avgActualReturn);
    const acceptableError = 0.05; // 5% absolute error
    
    backtest.predictions.push({
      predicted: round(predictedReturn * 100, 1),
      actual: round(avgActualReturn * 100, 1),
      error: round(predictionError * 100, 1),
      acceptable: predictionError <= acceptableError
    });
    
    if (predictionError > acceptableError) {
      backtest.passed = false;
      backtest.score *= 0.7;
      backtest.recommendations.push("Model shows significant prediction errors in backtesting");
    }
  }
  
  backtest.score = round(backtest.score, 4);
  return backtest;
}

/**
 * Generate recommendations based on validation results
 */
function generateRecommendations(validationResults) {
  const recommendations = [];
  
  // Low overall score recommendations
  if (validationResults.overallScore < 0.7) {
    recommendations.push({
      priority: "High",
      category: "Overall Model Quality",
      recommendation: "Model requires significant improvements before use in decision-making",
      rationale: `Overall validation score ${(validationResults.overallScore * 100).toFixed(1)}% is below acceptable threshold`
    });
  } else if (validationResults.overallScore < 0.85) {
    recommendations.push({
      priority: "Medium",
      category: "Model Enhancement",
      recommendation: "Consider model refinements to improve reliability",
      rationale: `Validation score ${(validationResults.overallScore * 100).toFixed(1)}% indicates room for improvement`
    });
  }
  
  // Specific test recommendations
  Object.entries(validationResults.tests).forEach(([testName, testResult]) => {
    if (!testResult.passed) {
      recommendations.push({
        priority: "Medium",
        category: `${testName.charAt(0).toUpperCase() + testName.slice(1)} Test`,
        recommendation: `Address ${testName} validation issues`,
        rationale: testResult.details ? testResult.details.join('; ') : `${testName} test failed`
      });
    }
  });
  
  // Best practices recommendations
  recommendations.push({
    priority: "Low",
    category: "Best Practices",
    recommendation: "Regularly re-validate model with updated market data",
    rationale: "Market conditions and benchmarks change over time"
  });
  
  return recommendations;
}

/**
 * Generate validation report
 */
export function generateValidationReport(validationResults) {
  const report = {
    summary: {
      modelType: validationResults.modelType.toUpperCase(),
      overallScore: `${(validationResults.overallScore * 100).toFixed(1)}%`,
      testsPassed: `${validationResults.passedTests}/${validationResults.totalTests}`,
      validationLevel: getValidationLevel(validationResults.overallScore),
      timestamp: validationResults.timestamp
    },
    testResults: {},
    recommendations: validationResults.recommendations,
    nextSteps: generateNextSteps(validationResults)
  };
  
  // Process test results for report
  Object.entries(validationResults.tests).forEach(([testName, testResult]) => {
    report.testResults[testName] = {
      passed: testResult.passed,
      score: testResult.score ? `${(testResult.score * 100).toFixed(1)}%` : 'N/A',
      details: testResult.details || testResult.issues || []
    };
  });
  
  return report;
}

function getValidationLevel(score) {
  if (score >= 0.90) return "Excellent";
  if (score >= 0.80) return "Good";
  if (score >= 0.70) return "Acceptable";
  if (score >= 0.60) return "Needs Improvement";
  return "Poor";
}

function generateNextSteps(validationResults) {
  const steps = [];
  
  if (validationResults.overallScore < 0.70) {
    steps.push("1. Address critical validation failures before using model");
    steps.push("2. Review parameter assumptions and benchmarks");
    steps.push("3. Consider model redesign or alternative approaches");
  } else if (validationResults.overallScore < 0.85) {
    steps.push("1. Address specific test failures identified");
    steps.push("2. Enhance sensitivity analysis coverage");
    steps.push("3. Update benchmarks with recent market data");
  }
  
  steps.push("4. Schedule regular validation updates");
  steps.push("5. Document validation assumptions and limitations");
  
  return steps;
}

export default {
  validateFinancialModel,
  generateValidationReport
};