/**
 * Dynamic Working Capital Modeling Engine
 * Institutional-grade working capital forecasting with seasonal patterns and business cycle adjustments
 * 
 * Features:
 * - Component-based working capital modeling (A/R, Inventory, A/P)
 * - Seasonal pattern recognition and forecasting
 * - Business cycle adjustments
 * - Cash conversion cycle optimization
 * - Industry-specific working capital benchmarks
 * - Dynamic DSO, DIO, and DPO modeling
 */

import { round, makePolicy } from '../valuation-core/policy.js';

/**
 * Dynamic working capital calculation with seasonal and cyclical adjustments
 */
export function calculateDynamicWorkingCapital({
  baseParams,
  historicalData = {},
  projectionYears = 5,
  seasonalityData = {},
  industryBenchmarks = {},
  businessCycleAdjustments = {},
  policy
}) {
  const p = makePolicy(policy);
  
  // Initialize working capital components
  const workingCapitalProjections = {
    accountsReceivable: [],
    inventory: [],
    accountsPayable: [],
    netWorkingCapital: [],
    workingCapitalChange: [],
    dso: [], // Days Sales Outstanding
    dio: [], // Days Inventory Outstanding  
    dpo: [], // Days Payable Outstanding
    cashConversionCycle: [],
    seasonalityFactors: [],
    businessCycleAdjustments: []
  };
  
  // Extract base parameters
  const {
    revenue = [],
    cogs = [],
    baseDSO = 45,
    baseDIO = 60, 
    baseDPO = 30,
    growthRate = 0.15,
    workingCapitalIntensity = 0.12
  } = baseParams;
  
  // Generate revenue projections if not provided
  let revenueProjections = revenue;
  if (!revenueProjections.length) {
    revenueProjections = generateRevenueProjections(baseParams.baseRevenue || 1000, growthRate, projectionYears);
  }
  
  // Generate COGS projections if not provided
  let cogsProjections = cogs;
  if (!cogsProjections.length) {
    const cogsMargin = baseParams.cogsMargin || 0.60;
    cogsProjections = revenueProjections.map(rev => rev * cogsMargin);
  }
  
  // Calculate historical working capital metrics if data is available
  const historicalMetrics = analyzeHistoricalWorkingCapital(historicalData);
  
  // Determine seasonal patterns
  const seasonalPatterns = determineSeasonalPatterns(seasonalityData, historicalMetrics);
  
  // Project working capital components for each year
  for (let year = 0; year < projectionYears; year++) {
    const yearRevenue = revenueProjections[year];
    const yearCOGS = cogsProjections[year];
    const quarterInYear = year % 4; // Simplified quarterly seasonality
    
    // Apply seasonal adjustments
    const seasonalityFactor = calculateSeasonalityFactor(quarterInYear, seasonalPatterns);
    workingCapitalProjections.seasonalityFactors.push(seasonalityFactor);
    
    // Apply business cycle adjustments
    const cycleAdjustment = calculateBusinessCycleAdjustment(year, businessCycleAdjustments);
    workingCapitalProjections.businessCycleAdjustments.push(cycleAdjustment);
    
    // Calculate dynamic DSO with industry drift and seasonality
    const adjustedDSO = calculateDynamicDSO({
      baseDSO,
      year,
      seasonalityFactor,
      cycleAdjustment,
      historicalMetrics,
      industryBenchmarks,
      revenue: yearRevenue
    });
    workingCapitalProjections.dso.push(adjustedDSO);
    
    // Calculate dynamic DIO
    const adjustedDIO = calculateDynamicDIO({
      baseDIO,
      year,
      seasonalityFactor,
      cycleAdjustment,
      historicalMetrics,
      industryBenchmarks,
      cogs: yearCOGS
    });
    workingCapitalProjections.dio.push(adjustedDIO);
    
    // Calculate dynamic DPO
    const adjustedDPO = calculateDynamicDPO({
      baseDPO,
      year,
      seasonalityFactor,
      cycleAdjustment,
      historicalMetrics,
      industryBenchmarks,
      cogs: yearCOGS
    });
    workingCapitalProjections.dpo.push(adjustedDPO);
    
    // Calculate working capital components
    const accountsReceivable = (yearRevenue * adjustedDSO) / 365;
    const inventory = (yearCOGS * adjustedDIO) / 365;
    const accountsPayable = (yearCOGS * adjustedDPO) / 365;
    const netWorkingCapital = accountsReceivable + inventory - accountsPayable;
    
    workingCapitalProjections.accountsReceivable.push(round(accountsReceivable, p.precision.internal));
    workingCapitalProjections.inventory.push(round(inventory, p.precision.internal));
    workingCapitalProjections.accountsPayable.push(round(accountsPayable, p.precision.internal));
    workingCapitalProjections.netWorkingCapital.push(round(netWorkingCapital, p.precision.internal));
    
    // Calculate working capital change
    const previousNWC = year > 0 ? workingCapitalProjections.netWorkingCapital[year - 1] : (baseParams.initialWorkingCapital || 0);
    const workingCapitalChange = netWorkingCapital - previousNWC;
    workingCapitalProjections.workingCapitalChange.push(round(workingCapitalChange, p.precision.internal));
    
    // Calculate cash conversion cycle
    const cashConversionCycle = adjustedDSO + adjustedDIO - adjustedDPO;
    workingCapitalProjections.cashConversionCycle.push(round(cashConversionCycle, 1));
  }
  
  // Calculate optimization opportunities
  const optimizationAnalysis = analyzeWorkingCapitalOptimization(workingCapitalProjections, industryBenchmarks, baseParams);
  
  // Calculate financing implications
  const financingAnalysis = analyzeWorkingCapitalFinancing(workingCapitalProjections, baseParams);
  
  return {
    projections: workingCapitalProjections,
    optimization: optimizationAnalysis,
    financing: financingAnalysis,
    historicalAnalysis: historicalMetrics,
    seasonalAnalysis: seasonalPatterns,
    metadata: {
      projectionYears,
      timestamp: new Date().toISOString(),
      policy: p
    }
  };
}

/**
 * Generate revenue projections with growth patterns
 */
function generateRevenueProjections(baseRevenue, growthRate, years) {
  const projections = [];
  let currentRevenue = baseRevenue;
  
  for (let year = 1; year <= years; year++) {
    // Apply diminishing growth rate over time
    const adjustedGrowthRate = growthRate * Math.pow(0.95, year - 1); // 5% annual decay
    currentRevenue *= (1 + adjustedGrowthRate);
    projections.push(currentRevenue);
  }
  
  return projections;
}

/**
 * Analyze historical working capital patterns
 */
function analyzeHistoricalWorkingCapital(historicalData) {
  const analysis = {
    hasHistoricalData: Object.keys(historicalData).length > 0,
    trends: {},
    volatility: {},
    cyclicality: {}
  };
  
  if (!analysis.hasHistoricalData) return analysis;
  
  // Analyze DSO trends
  if (historicalData.dso && historicalData.dso.length > 1) {
    const dsoData = historicalData.dso;
    analysis.trends.dso = {
      average: dsoData.reduce((sum, val) => sum + val, 0) / dsoData.length,
      trend: calculateTrend(dsoData),
      volatility: calculateVolatility(dsoData),
      min: Math.min(...dsoData),
      max: Math.max(...dsoData)
    };
  }
  
  // Analyze DIO trends
  if (historicalData.dio && historicalData.dio.length > 1) {
    const dioData = historicalData.dio;
    analysis.trends.dio = {
      average: dioData.reduce((sum, val) => sum + val, 0) / dioData.length,
      trend: calculateTrend(dioData),
      volatility: calculateVolatility(dioData),
      min: Math.min(...dioData),
      max: Math.max(...dioData)
    };
  }
  
  // Analyze DPO trends
  if (historicalData.dpo && historicalData.dpo.length > 1) {
    const dpoData = historicalData.dpo;
    analysis.trends.dpo = {
      average: dpoData.reduce((sum, val) => sum + val, 0) / dpoData.length,
      trend: calculateTrend(dpoData),
      volatility: calculateVolatility(dpoData),
      min: Math.min(...dpoData),
      max: Math.max(...dpoData)
    };
  }
  
  return analysis;
}

/**
 * Determine seasonal patterns from historical data or industry norms
 */
function determineSeasonalPatterns(seasonalityData, historicalMetrics) {
  const patterns = {
    hasSeasonality: false,
    quarterly: [1.0, 1.0, 1.0, 1.0], // Q1, Q2, Q3, Q4 multipliers
    dsoSeasonality: [1.0, 1.0, 1.0, 1.0],
    dioSeasonality: [1.0, 1.0, 1.0, 1.0],
    dpoSeasonality: [1.0, 1.0, 1.0, 1.0]
  };
  
  // Use provided seasonality data if available
  if (seasonalityData.quarterly) {
    patterns.hasSeasonality = true;
    patterns.quarterly = seasonalityData.quarterly;
  }
  
  // Apply component-specific seasonality if provided
  if (seasonalityData.dsoSeasonality) {
    patterns.dsoSeasonality = seasonalityData.dsoSeasonality;
  }
  if (seasonalityData.dioSeasonality) {
    patterns.dioSeasonality = seasonalityData.dioSeasonality;
  }
  if (seasonalityData.dpoSeasonality) {
    patterns.dpoSeasonality = seasonalityData.dpoSeasonality;
  }
  
  // If no seasonality data provided, use industry defaults
  if (!patterns.hasSeasonality && seasonalityData.industry) {
    patterns.quarterly = getIndustrySeasonalityPattern(seasonalityData.industry);
    patterns.hasSeasonality = true;
  }
  
  return patterns;
}

/**
 * Get industry-specific seasonality patterns
 */
function getIndustrySeasonalityPattern(industry) {
  const industryPatterns = {
    'retail': [0.85, 0.95, 1.05, 1.15], // Higher in Q4 (holiday season)
    'agriculture': [0.90, 1.20, 1.10, 0.80], // Peak in growing/harvest seasons
    'construction': [0.80, 1.10, 1.15, 0.95], // Weather-dependent
    'tourism': [0.90, 1.15, 1.20, 0.75], // Summer peak
    'technology': [1.0, 1.0, 1.0, 1.0], // Generally stable
    'manufacturing': [0.95, 1.05, 1.05, 0.95] // Moderate seasonality
  };
  
  return industryPatterns[industry] || [1.0, 1.0, 1.0, 1.0];
}

/**
 * Calculate seasonality factor for a given period
 */
function calculateSeasonalityFactor(quarter, seasonalPatterns) {
  if (!seasonalPatterns.hasSeasonality) {
    return {
      overall: 1.0,
      dso: 1.0,
      dio: 1.0,
      dpo: 1.0
    };
  }
  
  return {
    overall: seasonalPatterns.quarterly[quarter],
    dso: seasonalPatterns.dsoSeasonality[quarter],
    dio: seasonalPatterns.dioSeasonality[quarter],
    dpo: seasonalPatterns.dpoSeasonality[quarter]
  };
}

/**
 * Calculate business cycle adjustment
 */
function calculateBusinessCycleAdjustment(year, businessCycleAdjustments) {
  const adjustment = {
    dso: 1.0,
    dio: 1.0,
    dpo: 1.0,
    phase: 'stable'
  };
  
  if (!businessCycleAdjustments.enabled) return adjustment;
  
  // Determine business cycle phase
  const cycleLength = businessCycleAdjustments.cycleLength || 7; // 7-year cycle
  const cyclePosition = (year % cycleLength) / cycleLength;
  
  if (cyclePosition < 0.25) {
    // Expansion phase
    adjustment.phase = 'expansion';
    adjustment.dso = 1.1; // Customers take longer to pay during expansion
    adjustment.dio = 0.95; // Lower inventory turnover
    adjustment.dpo = 1.05; // Take advantage of credit terms
  } else if (cyclePosition < 0.5) {
    // Peak phase
    adjustment.phase = 'peak';
    adjustment.dso = 1.15;
    adjustment.dio = 0.9;
    adjustment.dpo = 1.1;
  } else if (cyclePosition < 0.75) {
    // Contraction phase
    adjustment.phase = 'contraction';
    adjustment.dso = 0.9; // Tighter credit management
    adjustment.dio = 1.1; // Higher inventory due to lower sales
    adjustment.dpo = 0.95; // Pay suppliers faster to maintain relationships
  } else {
    // Trough phase
    adjustment.phase = 'trough';
    adjustment.dso = 0.85;
    adjustment.dio = 1.15;
    adjustment.dpo = 0.9;
  }
  
  return adjustment;
}

/**
 * Calculate dynamic DSO with multiple adjustments
 */
function calculateDynamicDSO({
  baseDSO,
  year,
  seasonalityFactor,
  cycleAdjustment,
  historicalMetrics,
  industryBenchmarks,
  revenue
}) {
  let adjustedDSO = baseDSO;
  
  // Apply historical trend if available
  if (historicalMetrics.trends && historicalMetrics.trends.dso) {
    const trendAdjustment = 1 + (historicalMetrics.trends.dso.trend * year * 0.5); // Moderate trend impact
    adjustedDSO *= trendAdjustment;
  }
  
  // Apply seasonality
  adjustedDSO *= seasonalityFactor.dso;
  
  // Apply business cycle adjustment
  adjustedDSO *= cycleAdjustment.dso;
  
  // Apply industry benchmark convergence (gradual move toward benchmark)
  if (industryBenchmarks.dso) {
    const convergenceRate = 0.1; // 10% convergence per year
    const benchmark = industryBenchmarks.dso;
    const convergenceFactor = 1 + (convergenceRate * year * (benchmark - baseDSO) / baseDSO);
    adjustedDSO *= Math.max(0.5, Math.min(1.5, convergenceFactor)); // Cap adjustment
  }
  
  // Apply size/scale effects (larger companies typically have better DSO)
  if (revenue > 1000) { // Revenue in millions
    const scaleEffect = Math.max(0.9, 1 - Math.log10(revenue / 1000) * 0.05);
    adjustedDSO *= scaleEffect;
  }
  
  return Math.max(15, Math.min(120, adjustedDSO)); // Reasonable bounds
}

/**
 * Calculate dynamic DIO with inventory management improvements
 */
function calculateDynamicDIO({
  baseDIO,
  year,
  seasonalityFactor,
  cycleAdjustment,
  historicalMetrics,
  industryBenchmarks,
  cogs
}) {
  let adjustedDIO = baseDIO;
  
  // Apply efficiency improvements over time (supply chain optimization)
  const efficiencyImprovement = Math.pow(0.98, year); // 2% annual improvement
  adjustedDIO *= efficiencyImprovement;
  
  // Apply historical trend
  if (historicalMetrics.trends && historicalMetrics.trends.dio) {
    const trendAdjustment = 1 + (historicalMetrics.trends.dio.trend * year * 0.3);
    adjustedDIO *= trendAdjustment;
  }
  
  // Apply seasonality
  adjustedDIO *= seasonalityFactor.dio;
  
  // Apply business cycle adjustment
  adjustedDIO *= cycleAdjustment.dio;
  
  // Apply industry benchmark convergence
  if (industryBenchmarks.dio) {
    const convergenceRate = 0.08; // 8% convergence per year
    const benchmark = industryBenchmarks.dio;
    const convergenceFactor = 1 + (convergenceRate * year * (benchmark - baseDIO) / baseDIO);
    adjustedDIO *= Math.max(0.6, Math.min(1.4, convergenceFactor));
  }
  
  return Math.max(20, Math.min(200, adjustedDIO)); // Reasonable bounds
}

/**
 * Calculate dynamic DPO with supplier relationship optimization
 */
function calculateDynamicDPO({
  baseDPO,
  year,
  seasonalityFactor,
  cycleAdjustment,
  historicalMetrics,
  industryBenchmarks,
  cogs
}) {
  let adjustedDPO = baseDPO;
  
  // Apply payment optimization over time (better supplier negotiations)
  const optimizationFactor = Math.min(1.2, 1 + year * 0.02); // Gradual improvement
  adjustedDPO *= optimizationFactor;
  
  // Apply historical trend
  if (historicalMetrics.trends && historicalMetrics.trends.dpo) {
    const trendAdjustment = 1 + (historicalMetrics.trends.dpo.trend * year * 0.4);
    adjustedDPO *= trendAdjustment;
  }
  
  // Apply seasonality
  adjustedDPO *= seasonalityFactor.dpo;
  
  // Apply business cycle adjustment
  adjustedDPO *= cycleAdjustment.dpo;
  
  // Apply industry benchmark convergence
  if (industryBenchmarks.dpo) {
    const convergenceRate = 0.06; // 6% convergence per year
    const benchmark = industryBenchmarks.dpo;
    const convergenceFactor = 1 + (convergenceRate * year * (benchmark - baseDPO) / baseDPO);
    adjustedDPO *= Math.max(0.7, Math.min(1.3, convergenceFactor));
  }
  
  return Math.max(15, Math.min(90, adjustedDPO)); // Reasonable bounds
}

/**
 * Analyze working capital optimization opportunities
 */
function analyzeWorkingCapitalOptimization(projections, industryBenchmarks, baseParams) {
  const analysis = {
    opportunities: [],
    potentialSavings: {},
    recommendations: [],
    metrics: {}
  };
  
  // Calculate current average metrics
  const avgDSO = projections.dso.reduce((sum, val) => sum + val, 0) / projections.dso.length;
  const avgDIO = projections.dio.reduce((sum, val) => sum + val, 0) / projections.dio.length;
  const avgDPO = projections.dpo.reduce((sum, val) => sum + val, 0) / projections.dpo.length;
  const avgCCC = projections.cashConversionCycle.reduce((sum, val) => sum + val, 0) / projections.cashConversionCycle.length;
  
  analysis.metrics = { avgDSO, avgDIO, avgDPO, avgCCC };
  
  // DSO optimization
  if (industryBenchmarks.dso && avgDSO > industryBenchmarks.dso) {
    const dsoReduction = avgDSO - industryBenchmarks.dso;
    const avgRevenue = (baseParams.baseRevenue || 1000) * 1.5; // Approximate mid-period revenue
    const potentialSavings = (avgRevenue * dsoReduction) / 365;
    
    analysis.opportunities.push({
      component: 'DSO',
      currentValue: round(avgDSO, 1),
      benchmarkValue: round(industryBenchmarks.dso, 1),
      improvement: round(dsoReduction, 1),
      potentialSavings: round(potentialSavings, 0),
      description: `Reduce DSO by ${dsoReduction.toFixed(1)} days to match industry benchmark`
    });
    
    analysis.potentialSavings.dso = potentialSavings;
    analysis.recommendations.push({
      priority: 'High',
      category: 'Collections',
      action: 'Implement automated invoicing and follow-up processes',
      impact: `Free up ${potentialSavings.toFixed(0)}M in working capital`
    });
  }
  
  // DIO optimization
  if (industryBenchmarks.dio && avgDIO > industryBenchmarks.dio) {
    const dioReduction = avgDIO - industryBenchmarks.dio;
    const avgCOGS = (baseParams.baseRevenue || 1000) * (baseParams.cogsMargin || 0.6) * 1.5;
    const potentialSavings = (avgCOGS * dioReduction) / 365;
    
    analysis.opportunities.push({
      component: 'DIO',
      currentValue: round(avgDIO, 1),
      benchmarkValue: round(industryBenchmarks.dio, 1),
      improvement: round(dioReduction, 1),
      potentialSavings: round(potentialSavings, 0),
      description: `Reduce inventory days by ${dioReduction.toFixed(1)} days through better demand forecasting`
    });
    
    analysis.potentialSavings.dio = potentialSavings;
    analysis.recommendations.push({
      priority: 'Medium',
      category: 'Inventory Management',
      action: 'Implement just-in-time inventory and demand forecasting',
      impact: `Free up ${potentialSavings.toFixed(0)}M in working capital`
    });
  }
  
  // DPO optimization
  if (industryBenchmarks.dpo && avgDPO < industryBenchmarks.dpo) {
    const dpoIncrease = industryBenchmarks.dpo - avgDPO;
    const avgCOGS = (baseParams.baseRevenue || 1000) * (baseParams.cogsMargin || 0.6) * 1.5;
    const potentialBenefit = (avgCOGS * dpoIncrease) / 365;
    
    analysis.opportunities.push({
      component: 'DPO',
      currentValue: round(avgDPO, 1),
      benchmarkValue: round(industryBenchmarks.dpo, 1),
      improvement: round(dpoIncrease, 1),
      potentialSavings: round(potentialBenefit, 0),
      description: `Extend payment terms by ${dpoIncrease.toFixed(1)} days through supplier negotiations`
    });
    
    analysis.potentialSavings.dpo = potentialBenefit;
    analysis.recommendations.push({
      priority: 'Medium',
      category: 'Supplier Management',
      action: 'Negotiate extended payment terms with key suppliers',
      impact: `Generate ${potentialBenefit.toFixed(0)}M in additional working capital`
    });
  }
  
  // Calculate total optimization potential
  analysis.potentialSavings.total = (analysis.potentialSavings.dso || 0) + 
                                   (analysis.potentialSavings.dio || 0) + 
                                   (analysis.potentialSavings.dpo || 0);
  
  return analysis;
}

/**
 * Analyze working capital financing implications
 */
function analyzeWorkingCapitalFinancing(projections, baseParams) {
  const analysis = {
    financingNeeds: [],
    cumulativeInvestment: 0,
    peakFunding: 0,
    seasonalFunding: {},
    recommendations: []
  };
  
  let cumulativeWC = baseParams.initialWorkingCapital || 0;
  
  // Calculate financing needs by period
  projections.workingCapitalChange.forEach((change, index) => {
    cumulativeWC += change;
    analysis.financingNeeds.push({
      period: index + 1,
      change: round(change, 1),
      cumulativeWC: round(cumulativeWC, 1),
      cumulativeInvestment: round(Math.max(0, cumulativeWC - (baseParams.initialWorkingCapital || 0)), 1)
    });
  });
  
  // Calculate peak funding requirement
  analysis.peakFunding = Math.max(...analysis.financingNeeds.map(n => n.cumulativeInvestment));
  analysis.cumulativeInvestment = analysis.financingNeeds[analysis.financingNeeds.length - 1].cumulativeInvestment;
  
  // Analyze seasonal funding patterns
  if (projections.seasonalityFactors.some(f => f.overall !== 1.0)) {
    const seasonalWC = projections.seasonalityFactors.map((factor, index) => 
      projections.netWorkingCapital[index] * factor.overall
    );
    
    const maxSeasonal = Math.max(...seasonalWC);
    const minSeasonal = Math.min(...seasonalWC);
    
    analysis.seasonalFunding = {
      variance: round(maxSeasonal - minSeasonal, 1),
      maxRequirement: round(maxSeasonal, 1),
      minRequirement: round(minSeasonal, 1)
    };
    
    if (analysis.seasonalFunding.variance > analysis.cumulativeInvestment * 0.2) {
      analysis.recommendations.push({
        priority: 'High',
        category: 'Seasonal Financing',
        action: 'Establish revolving credit facility for seasonal working capital needs',
        impact: `Manage ${analysis.seasonalFunding.variance}M seasonal variance`
      });
    }
  }
  
  // Generate financing recommendations
  if (analysis.cumulativeInvestment > 0) {
    if (analysis.cumulativeInvestment > 50) { // Significant investment
      analysis.recommendations.push({
        priority: 'High',
        category: 'Growth Financing',
        action: 'Secure dedicated working capital facility',
        impact: `Fund ${analysis.cumulativeInvestment}M working capital growth`
      });
    }
    
    if (analysis.peakFunding > analysis.cumulativeInvestment * 1.5) {
      analysis.recommendations.push({
        priority: 'Medium',
        category: 'Peak Funding',
        action: 'Consider asset-based lending for inventory and receivables',
        impact: `Optimize funding for ${analysis.peakFunding}M peak requirement`
      });
    }
  }
  
  return analysis;
}

// Utility functions

function calculateTrend(data) {
  const n = data.length;
  if (n < 2) return 0;
  
  const sumX = n * (n + 1) / 2;
  const sumY = data.reduce((sum, val) => sum + val, 0);
  const sumXY = data.reduce((sum, val, index) => sum + val * (index + 1), 0);
  const sumX2 = n * (n + 1) * (2 * n + 1) / 6;
  
  return (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
}

function calculateVolatility(data) {
  if (data.length < 2) return 0;
  
  const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
  const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
  return Math.sqrt(variance);
}

export default {
  calculateDynamicWorkingCapital,
  getIndustrySeasonalityPattern
};