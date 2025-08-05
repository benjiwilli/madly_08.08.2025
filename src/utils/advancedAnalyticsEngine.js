/**
 * Advanced Analytics Engine for Mad Lab
 * Comprehensive statistical analysis, forecasting, and business intelligence
 */

import { calculateConfidenceScore, detectPatterns } from './ai-ml.js';

class AdvancedAnalyticsEngine {
  constructor() {
    this.modelCache = new Map();
    this.forecastCache = new Map();
    this.benchmarkData = new Map();
    this.statisticalModels = new Map();
    this.correlationMatrix = new Map();
    this.regressionModels = new Map();
  }

  // Statistical Analysis Methods
  calculateDescriptiveStats(data, field = 'value') {
    if (!Array.isArray(data) || data.length === 0) {
      return null;
    }

    const values = data.map(d => Number(d[field] || d) || 0);
    const n = values.length;
    const mean = values.reduce((sum, val) => sum + val, 0) / n;
    
    // Variance and standard deviation
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
    const stdDev = Math.sqrt(variance);
    
    // Sorted values for percentiles
    const sorted = [...values].sort((a, b) => a - b);
    
    // Quartiles
    const q1 = this.percentile(sorted, 25);
    const median = this.percentile(sorted, 50);
    const q3 = this.percentile(sorted, 75);
    const iqr = q3 - q1;
    
    // Skewness and kurtosis
    const skewness = this.calculateSkewness(values, mean, stdDev);
    const kurtosis = this.calculateKurtosis(values, mean, stdDev);
    
    return {
      count: n,
      mean,
      median,
      mode: this.calculateMode(values),
      variance,
      stdDev,
      min: Math.min(...values),
      max: Math.max(...values),
      range: Math.max(...values) - Math.min(...values),
      q1,
      q3,
      iqr,
      skewness,
      kurtosis,
      coefficientOfVariation: stdDev / Math.abs(mean || 1),
      percentiles: {
        p5: this.percentile(sorted, 5),
        p10: this.percentile(sorted, 10),
        p25: q1,
        p50: median,
        p75: q3,
        p90: this.percentile(sorted, 90),
        p95: this.percentile(sorted, 95)
      }
    };
  }

  percentile(sortedArray, percentile) {
    const index = (percentile / 100) * (sortedArray.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index % 1;
    
    if (upper >= sortedArray.length) return sortedArray[sortedArray.length - 1];
    return sortedArray[lower] * (1 - weight) + sortedArray[upper] * weight;
  }

  calculateMode(values) {
    const frequency = {};
    let maxFreq = 0;
    let mode = null;
    
    values.forEach(value => {
      frequency[value] = (frequency[value] || 0) + 1;
      if (frequency[value] > maxFreq) {
        maxFreq = frequency[value];
        mode = value;
      }
    });
    
    return maxFreq > 1 ? mode : null;
  }

  calculateSkewness(values, mean, stdDev) {
    if (stdDev === 0) return 0;
    const n = values.length;
    const skewness = values.reduce((sum, val) => {
      return sum + Math.pow((val - mean) / stdDev, 3);
    }, 0) / n;
    return skewness;
  }

  calculateKurtosis(values, mean, stdDev) {
    if (stdDev === 0) return 0;
    const n = values.length;
    const kurtosis = values.reduce((sum, val) => {
      return sum + Math.pow((val - mean) / stdDev, 4);
    }, 0) / n;
    return kurtosis - 3; // Excess kurtosis
  }

  // Correlation Analysis
  calculateCorrelation(dataX, dataY, fieldX = 'value', fieldY = 'value') {
    if (!Array.isArray(dataX) || !Array.isArray(dataY) || dataX.length !== dataY.length) {
      return null;
    }

    const valuesX = dataX.map(d => Number(d[fieldX] || d) || 0);
    const valuesY = dataY.map(d => Number(d[fieldY] || d) || 0);
    
    const meanX = valuesX.reduce((sum, val) => sum + val, 0) / valuesX.length;
    const meanY = valuesY.reduce((sum, val) => sum + val, 0) / valuesY.length;
    
    let numerator = 0;
    let sumSquareX = 0;
    let sumSquareY = 0;
    
    for (let i = 0; i < valuesX.length; i++) {
      const diffX = valuesX[i] - meanX;
      const diffY = valuesY[i] - meanY;
      numerator += diffX * diffY;
      sumSquareX += diffX * diffX;
      sumSquareY += diffY * diffY;
    }
    
    const denominator = Math.sqrt(sumSquareX * sumSquareY);
    if (denominator === 0) return 0;
    
    const correlation = numerator / denominator;
    
    return {
      coefficient: correlation,
      strength: this.interpretCorrelationStrength(correlation),
      pValue: this.calculateCorrelationPValue(correlation, valuesX.length),
      isSignificant: Math.abs(correlation) > this.getCriticalValue(valuesX.length)
    };
  }

  interpretCorrelationStrength(coefficient) {
    const abs = Math.abs(coefficient);
    if (abs >= 0.9) return 'Very Strong';
    if (abs >= 0.7) return 'Strong';
    if (abs >= 0.5) return 'Moderate';
    if (abs >= 0.3) return 'Weak';
    return 'Very Weak';
  }

  calculateCorrelationPValue(r, n) {
    if (n <= 2) return 1;
    const t = r * Math.sqrt((n - 2) / (1 - r * r));
    return 2 * (1 - this.tDistCDF(Math.abs(t), n - 2));
  }

  getCriticalValue(n, alpha = 0.05) {
    // Simplified critical values for correlation coefficient
    if (n <= 10) return 0.632;
    if (n <= 20) return 0.444;
    if (n <= 30) return 0.361;
    if (n <= 50) return 0.279;
    return 0.195;
  }

  // Time Series Analysis and Forecasting
  generateForecast(data, periods = 7, method = 'linear', seasonality = null) {
    const cacheKey = `${JSON.stringify(data)}_${periods}_${method}`;
    
    if (this.forecastCache.has(cacheKey)) {
      return this.forecastCache.get(cacheKey);
    }

    let forecast;
    switch (method) {
      case 'linear':
        forecast = this.linearForecast(data, periods);
        break;
      case 'exponential':
        forecast = this.exponentialSmoothing(data, periods);
        break;
      case 'seasonal':
        forecast = this.seasonalForecast(data, periods, seasonality);
        break;
      case 'arima':
        forecast = this.simpleARIMA(data, periods);
        break;
      default:
        forecast = this.linearForecast(data, periods);
    }

    this.forecastCache.set(cacheKey, forecast);
    return forecast;
  }

  linearForecast(data, periods) {
    if (!Array.isArray(data) || data.length < 2) {
      return { forecast: [], confidence: 0, method: 'linear' };
    }

    const values = data.map((d, i) => ({ x: i, y: Number(d.value || d) || 0 }));
    const regression = this.linearRegression(values);
    
    const forecast = [];
    const lastIndex = values.length - 1;
    
    for (let i = 1; i <= periods; i++) {
      const x = lastIndex + i;
      const predicted = regression.slope * x + regression.intercept;
      const confidence = Math.max(0.1, regression.rSquared - (i * 0.05)); // Decrease confidence over time
      
      forecast.push({
        value: predicted,
        confidence,
        period: i,
        timestamp: Date.now() + (i * 24 * 60 * 60 * 1000), // Daily intervals
        method: 'linear'
      });
    }

    return {
      forecast,
      confidence: regression.rSquared,
      method: 'linear',
      model: regression
    };
  }

  exponentialSmoothing(data, periods, alpha = 0.3) {
    if (!Array.isArray(data) || data.length < 2) {
      return { forecast: [], confidence: 0, method: 'exponential' };
    }

    const values = data.map(d => Number(d.value || d) || 0);
    let smoothed = values[0];
    const smoothedValues = [smoothed];
    
    // Calculate smoothed values
    for (let i = 1; i < values.length; i++) {
      smoothed = alpha * values[i] + (1 - alpha) * smoothed;
      smoothedValues.push(smoothed);
    }
    
    // Calculate forecast
    const forecast = [];
    let lastSmoothed = smoothedValues[smoothedValues.length - 1];
    
    for (let i = 1; i <= periods; i++) {
      const confidence = Math.max(0.1, 0.8 - (i * 0.08));
      forecast.push({
        value: lastSmoothed,
        confidence,
        period: i,
        timestamp: Date.now() + (i * 24 * 60 * 60 * 1000),
        method: 'exponential'
      });
    }

    return {
      forecast,
      confidence: 0.7,
      method: 'exponential',
      alpha
    };
  }

  seasonalForecast(data, periods, seasonalPeriod = 7) {
    if (!Array.isArray(data) || data.length < seasonalPeriod * 2) {
      return this.linearForecast(data, periods);
    }

    const values = data.map(d => Number(d.value || d) || 0);
    
    // Decompose series into trend and seasonal components
    const seasonalIndices = this.calculateSeasonalIndices(values, seasonalPeriod);
    const deseasonalized = this.deseasonalize(values, seasonalIndices, seasonalPeriod);
    
    // Forecast trend
    const trendForecast = this.linearForecast(deseasonalized.map((v, i) => ({ value: v })), periods);
    
    // Apply seasonality to forecast
    const forecast = trendForecast.forecast.map((point, i) => {
      const seasonalIndex = seasonalIndices[i % seasonalPeriod];
      return {
        ...point,
        value: point.value * seasonalIndex,
        method: 'seasonal'
      };
    });

    return {
      forecast,
      confidence: trendForecast.confidence * 0.9, // Slightly lower confidence for seasonal
      method: 'seasonal',
      seasonalPeriod,
      seasonalIndices
    };
  }

  calculateSeasonalIndices(values, period) {
    const seasonalSums = new Array(period).fill(0);
    const seasonalCounts = new Array(period).fill(0);
    
    values.forEach((value, index) => {
      const seasonIndex = index % period;
      seasonalSums[seasonIndex] += value;
      seasonalCounts[seasonIndex]++;
    });
    
    const overallMean = values.reduce((sum, val) => sum + val, 0) / values.length;
    
    return seasonalSums.map((sum, i) => {
      const seasonalMean = sum / seasonalCounts[i];
      return seasonalMean / overallMean;
    });
  }

  deseasonalize(values, seasonalIndices, period) {
    return values.map((value, index) => {
      const seasonalIndex = seasonalIndices[index % period];
      return value / seasonalIndex;
    });
  }

  // Regression Analysis
  linearRegression(points) {
    const n = points.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    
    points.forEach(point => {
      sumX += point.x;
      sumY += point.y;
      sumXY += point.x * point.y;
      sumXX += point.x * point.x;
    });
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // Calculate R-squared
    const meanY = sumY / n;
    let totalSumSquares = 0;
    let residualSumSquares = 0;
    
    points.forEach(point => {
      const predicted = slope * point.x + intercept;
      totalSumSquares += Math.pow(point.y - meanY, 2);
      residualSumSquares += Math.pow(point.y - predicted, 2);
    });
    
    const rSquared = 1 - (residualSumSquares / totalSumSquares);
    
    return {
      slope,
      intercept,
      rSquared,
      correlation: Math.sqrt(rSquared),
      equation: `y = ${slope.toFixed(4)}x + ${intercept.toFixed(4)}`,
      standardError: Math.sqrt(residualSumSquares / (n - 2))
    };
  }

  // Anomaly Detection
  detectAnomalies(data, method = 'zscore', threshold = 2.5) {
    if (!Array.isArray(data) || data.length < 3) {
      return [];
    }

    const values = data.map(d => Number(d.value || d) || 0);
    let anomalies = [];

    switch (method) {
      case 'zscore':
        anomalies = this.zScoreAnomalies(data, values, threshold);
        break;
      case 'iqr':
        anomalies = this.iqrAnomalies(data, values);
        break;
      case 'isolation':
        anomalies = this.isolationForestAnomalies(data, values);
        break;
      default:
        anomalies = this.zScoreAnomalies(data, values, threshold);
    }

    return anomalies;
  }

  zScoreAnomalies(data, values, threshold) {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length);
    
    if (stdDev === 0) return [];
    
    return data.filter((point, index) => {
      const zScore = Math.abs((values[index] - mean) / stdDev);
      return zScore > threshold;
    }).map((point, originalIndex) => ({
      ...point,
      anomalyScore: Math.abs((Number(point.value || point) - mean) / stdDev),
      method: 'zscore',
      threshold
    }));
  }

  iqrAnomalies(data, values) {
    const sorted = [...values].sort((a, b) => a - b);
    const q1 = this.percentile(sorted, 25);
    const q3 = this.percentile(sorted, 75);
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    
    return data.filter((point, index) => {
      const value = values[index];
      return value < lowerBound || value > upperBound;
    }).map(point => ({
      ...point,
      anomalyScore: Math.max(
        (lowerBound - Number(point.value || point)) / iqr,
        (Number(point.value || point) - upperBound) / iqr
      ),
      method: 'iqr',
      bounds: { lower: lowerBound, upper: upperBound }
    }));
  }

  // Business Intelligence Analytics
  calculateBusinessMetrics(deals, portfolioData) {
    const metrics = {
      financial: this.calculateFinancialMetrics(deals),
      operational: this.calculateOperationalMetrics(deals),
      portfolio: this.calculatePortfolioMetrics(portfolioData),
      benchmarks: this.calculateBenchmarks(deals)
    };

    return {
      ...metrics,
      insights: this.generateBusinessInsights(metrics),
      recommendations: this.generateRecommendations(metrics)
    };
  }

  calculateFinancialMetrics(deals) {
    if (!Array.isArray(deals) || deals.length === 0) {
      return {};
    }

    const totalValue = deals.reduce((sum, deal) => sum + (Number(deal.estimated_value) || 0), 0);
    const avgDealSize = totalValue / deals.length;
    const ebitdaMultiples = deals.map(deal => Number(deal.ebitda_multiple) || 0).filter(m => m > 0);
    const irrs = deals.map(deal => Number(deal.irr) || 0).filter(irr => irr > 0);
    
    return {
      totalValue,
      avgDealSize,
      dealCount: deals.length,
      avgEbitdaMultiple: ebitdaMultiples.length > 0 ? 
        ebitdaMultiples.reduce((sum, m) => sum + m, 0) / ebitdaMultiples.length : 0,
      avgIRR: irrs.length > 0 ? 
        irrs.reduce((sum, irr) => sum + irr, 0) / irrs.length : 0,
      medianIRR: irrs.length > 0 ? this.percentile(irrs.sort((a, b) => a - b), 50) : 0,
      valueByStage: this.groupByStage(deals),
      revenueGrowth: this.calculateRevenueGrowth(deals)
    };
  }

  calculateOperationalMetrics(deals) {
    const stages = ['diligence', 'negotiation', 'closed', 'integration'];
    const stageDistribution = {};
    const avgTimeInStage = {};
    
    stages.forEach(stage => {
      const stageDeals = deals.filter(deal => deal.status === stage);
      stageDistribution[stage] = stageDeals.length;
      
      // Calculate average time in stage (simplified)
      if (stageDeals.length > 0) {
        const avgTime = stageDeals.reduce((sum, deal) => {
          const createdDate = new Date(deal.created_at);
          const daysSinceCreated = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
          return sum + daysSinceCreated;
        }, 0) / stageDeals.length;
        avgTimeInStage[stage] = avgTime;
      }
    });

    return {
      stageDistribution,
      avgTimeInStage,
      conversionRate: this.calculateConversionRate(deals),
      pipelineVelocity: this.calculatePipelineVelocity(deals),
      dealSourceAnalysis: this.analyzeDealSources(deals)
    };
  }

  calculatePortfolioMetrics(portfolioData) {
    if (!Array.isArray(portfolioData) || portfolioData.length === 0) {
      return {};
    }

    const returns = portfolioData.map(d => Number(d.return) || 0);
    const volatility = this.calculateVolatility(returns);
    const sharpeRatio = this.calculateSharpeRatio(returns, 0.02); // 2% risk-free rate
    
    return {
      totalReturn: returns.reduce((sum, ret) => sum + ret, 0),
      avgReturn: returns.reduce((sum, ret) => sum + ret, 0) / returns.length,
      volatility,
      sharpeRatio,
      maxDrawdown: this.calculateMaxDrawdown(returns),
      beta: this.calculateBeta(returns),
      alpha: this.calculateAlpha(returns)
    };
  }

  calculateVolatility(returns) {
    const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / returns.length;
    return Math.sqrt(variance * 252); // Annualized volatility
  }

  calculateSharpeRatio(returns, riskFreeRate) {
    const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const excessReturn = avgReturn - riskFreeRate / 252; // Daily risk-free rate
    const volatility = this.calculateVolatility(returns) / Math.sqrt(252); // Daily volatility
    return volatility > 0 ? excessReturn / volatility : 0;
  }

  // Utility Functions
  tDistCDF(t, df) {
    // Simplified t-distribution CDF approximation
    return 0.5 + (t / Math.sqrt(df)) * 0.3;
  }

  generateBusinessInsights(metrics) {
    const insights = [];
    
    // Financial insights
    if (metrics.financial.avgIRR > 0.25) {
      insights.push({
        type: 'positive',
        category: 'financial',
        title: 'Strong Investment Returns',
        description: `Portfolio IRR of ${(metrics.financial.avgIRR * 100).toFixed(1)}% exceeds industry benchmarks`,
        impact: 'high'
      });
    }
    
    // Portfolio insights
    if (metrics.portfolio.sharpeRatio > 1) {
      insights.push({
        type: 'positive',
        category: 'portfolio',
        title: 'Excellent Risk-Adjusted Returns',
        description: `Sharpe ratio of ${metrics.portfolio.sharpeRatio.toFixed(2)} indicates strong risk management`,
        impact: 'high'
      });
    }
    
    return insights;
  }

  generateRecommendations(metrics) {
    const recommendations = [];
    
    if (metrics.operational.conversionRate < 0.15) {
      recommendations.push({
        priority: 'high',
        category: 'operational',
        title: 'Improve Deal Conversion',
        description: 'Consider refining deal sourcing and evaluation criteria',
        expectedImpact: '15-20% improvement in conversion rate'
      });
    }
    
    return recommendations;
  }

  // Additional helper methods
  groupByStage(deals) {
    return deals.reduce((acc, deal) => {
      const stage = deal.status || 'unknown';
      acc[stage] = (acc[stage] || 0) + (Number(deal.estimated_value) || 0);
      return acc;
    }, {});
  }

  calculateConversionRate(deals) {
    const totalDeals = deals.length;
    const closedDeals = deals.filter(deal => deal.status === 'closed').length;
    return totalDeals > 0 ? closedDeals / totalDeals : 0;
  }

  calculatePipelineVelocity(deals) {
    // Simplified pipeline velocity calculation
    const avgDealSize = deals.reduce((sum, deal) => sum + (Number(deal.estimated_value) || 0), 0) / deals.length;
    const conversionRate = this.calculateConversionRate(deals);
    const avgCycleTime = 90; // days, simplified
    
    return (avgDealSize * conversionRate) / avgCycleTime;
  }

  analyzeDealSources(deals) {
    return deals.reduce((acc, deal) => {
      const source = deal.source || 'unknown';
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {});
  }

  calculateRevenueGrowth(deals) {
    // Simplified revenue growth calculation
    const recentDeals = deals.filter(deal => {
      const dealDate = new Date(deal.created_at);
      const threeMonthsAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      return dealDate >= threeMonthsAgo;
    });
    
    const recentValue = recentDeals.reduce((sum, deal) => sum + (Number(deal.estimated_value) || 0), 0);
    const totalValue = deals.reduce((sum, deal) => sum + (Number(deal.estimated_value) || 0), 0);
    
    return recentValue / (totalValue - recentValue) - 1;
  }

  calculateMaxDrawdown(returns) {
    let maxDrawdown = 0;
    let peak = 0;
    let cumulative = 0;
    
    returns.forEach(ret => {
      cumulative += ret;
      if (cumulative > peak) peak = cumulative;
      const drawdown = (peak - cumulative) / peak;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });
    
    return maxDrawdown;
  }

  calculateBeta(returns, marketReturns = null) {
    // Simplified beta calculation (assuming market returns if not provided)
    if (!marketReturns) {
      marketReturns = returns.map(() => 0.08 / 252 + (Math.random() - 0.5) * 0.02); // Simulated market
    }
    
    const correlation = this.calculateCorrelation(
      returns.map(r => ({ value: r })),
      marketReturns.map(r => ({ value: r }))
    );
    
    if (!correlation) return 1;
    
    const portfolioVolatility = this.calculateVolatility(returns);
    const marketVolatility = this.calculateVolatility(marketReturns);
    
    return correlation.coefficient * (portfolioVolatility / marketVolatility);
  }

  calculateAlpha(returns, marketReturns = null, riskFreeRate = 0.02) {
    const portfolioReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length * 252;
    const beta = this.calculateBeta(returns, marketReturns);
    const marketReturn = marketReturns ? 
      marketReturns.reduce((sum, ret) => sum + ret, 0) / marketReturns.length * 252 : 0.08;
    
    return portfolioReturn - (riskFreeRate + beta * (marketReturn - riskFreeRate));
  }
}

// Singleton instance
const advancedAnalyticsEngine = new AdvancedAnalyticsEngine();

// Export functions for use in components
export function calculateAdvancedStats(data, field = 'value') {
  return advancedAnalyticsEngine.calculateDescriptiveStats(data, field);
}

export function generateAdvancedForecast(data, periods = 7, method = 'linear') {
  return advancedAnalyticsEngine.generateForecast(data, periods, method);
}

export function detectAdvancedAnomalies(data, method = 'zscore', threshold = 2.5) {
  return advancedAnalyticsEngine.detectAnomalies(data, method, threshold);
}

export function calculateCorrelationAnalysis(dataX, dataY, fieldX = 'value', fieldY = 'value') {
  return advancedAnalyticsEngine.calculateCorrelation(dataX, dataY, fieldX, fieldY);
}

export function calculateBusinessIntelligence(deals, portfolioData) {
  return advancedAnalyticsEngine.calculateBusinessMetrics(deals, portfolioData);
}

export function performLinearRegression(points) {
  return advancedAnalyticsEngine.linearRegression(points);
}

export default advancedAnalyticsEngine;