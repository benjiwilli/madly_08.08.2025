// Market Data Service for real-time market data, industry benchmarks, and trend analysis
import { supabase } from './supabase';

// Mock market data APIs (replace with real API integrations)
const MARKET_DATA_APIS = {
  // Alpha Vantage API for stock market data
  alphaVantage: {
    baseUrl: 'https://www.alphavantage.co/query',
    apiKey: process.env.REACT_APP_ALPHA_VANTAGE_API_KEY || 'demo'
  },
  
  // FRED API for economic indicators
  fred: {
    baseUrl: 'https://api.stlouisfed.org/fred/series',
    apiKey: process.env.REACT_APP_FRED_API_KEY || 'demo'
  },
  
  // Industry benchmark data (mock)
  industryBenchmarks: {
    healthcare: {
      avgMultiple: 12.5,
      growthRate: 8.2,
      riskScore: 0.3,
      marketSize: 4500000000000,
      keyMetrics: ['revenue_growth', 'ebitda_margin', 'patient_volume']
    },
    technology: {
      avgMultiple: 18.7,
      growthRate: 12.5,
      riskScore: 0.4,
      marketSize: 3200000000000,
      keyMetrics: ['revenue_growth', 'customer_acquisition_cost', 'lifetime_value']
    },
    manufacturing: {
      avgMultiple: 8.9,
      growthRate: 4.1,
      riskScore: 0.2,
      marketSize: 2800000000000,
      keyMetrics: ['revenue_growth', 'operating_margin', 'inventory_turnover']
    },
    retail: {
      avgMultiple: 6.2,
      growthRate: 3.8,
      riskScore: 0.3,
      marketSize: 1800000000000,
      keyMetrics: ['revenue_growth', 'same_store_sales', 'inventory_turnover']
    },
    financial_services: {
      avgMultiple: 10.3,
      growthRate: 6.7,
      riskScore: 0.5,
      marketSize: 2200000000000,
      keyMetrics: ['revenue_growth', 'net_interest_margin', 'loan_loss_provisions']
    },
    real_estate: {
      avgMultiple: 15.8,
      growthRate: 5.2,
      riskScore: 0.4,
      marketSize: 1600000000000,
      keyMetrics: ['revenue_growth', 'occupancy_rate', 'rental_yield']
    },
    energy: {
      avgMultiple: 7.4,
      growthRate: 2.9,
      riskScore: 0.6,
      marketSize: 1200000000000,
      keyMetrics: ['revenue_growth', 'production_efficiency', 'reserve_life']
    },
    consumer_goods: {
      avgMultiple: 9.1,
      growthRate: 4.5,
      riskScore: 0.2,
      marketSize: 1400000000000,
      keyMetrics: ['revenue_growth', 'brand_value', 'market_share']
    }
  }
};

class MarketDataService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  // Get industry benchmarks for a specific sector
  async getIndustryBenchmarks(sector) {
    const cacheKey = `benchmarks_${sector}`;
    
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      // Get benchmark data from database or API
      const { data: dbBenchmarks, error } = await supabase
        .from('industry_benchmarks')
        .select('*')
        .eq('sector', sector)
        .single();

      let benchmarks;
      
      if (dbBenchmarks) {
        benchmarks = dbBenchmarks;
      } else {
        // Fallback to mock data
        benchmarks = MARKET_DATA_APIS.industryBenchmarks[sector] || {
          avgMultiple: 10.0,
          growthRate: 5.0,
          riskScore: 0.3,
          marketSize: 1000000000000,
          keyMetrics: ['revenue_growth', 'ebitda_margin']
        };
      }

      // Add calculated metrics
      benchmarks = {
        ...benchmarks,
        calculatedMetrics: this.calculateBenchmarkMetrics(benchmarks),
        lastUpdated: new Date().toISOString()
      };

      this.setCache(cacheKey, benchmarks);
      return benchmarks;
    } catch (error) {
      console.error('Error fetching industry benchmarks:', error);
      return MARKET_DATA_APIS.industryBenchmarks[sector] || null;
    }
  }

  // Get comparable companies for a deal
  async getComparableCompanies(dealData) {
    const cacheKey = `comps_${dealData.sector}_${dealData.deal_size_usd}`;
    
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      // Get comparable companies from database
      const { data: comps, error } = await supabase
        .from('comparable_companies')
        .select('*')
        .eq('sector', dealData.sector)
        .gte('market_cap', dealData.deal_size_usd * 0.5)
        .lte('market_cap', dealData.deal_size_usd * 2)
        .order('market_cap', { ascending: false })
        .limit(10);

      if (error) throw error;

      const enhancedComps = comps.map(comp => ({
        ...comp,
        relevanceScore: this.calculateRelevanceScore(comp, dealData),
        metrics: this.calculateCompanyMetrics(comp)
      }));

      // Sort by relevance score
      enhancedComps.sort((a, b) => b.relevanceScore - a.relevanceScore);

      this.setCache(cacheKey, enhancedComps);
      return enhancedComps;
    } catch (error) {
      console.error('Error fetching comparable companies:', error);
      return this.getMockComparableCompanies(dealData);
    }
  }

  // Get market trends for a sector
  async getMarketTrends(sector, timeRange = '1y') {
    const cacheKey = `trends_${sector}_${timeRange}`;
    
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      // Get market trends from database
      const { data: trends, error } = await supabase
        .from('market_trends')
        .select('*')
        .eq('sector', sector)
        .gte('date', this.getDateRange(timeRange))
        .order('date', { ascending: true });

      if (error) throw error;

      const analyzedTrends = this.analyzeTrends(trends);
      this.setCache(cacheKey, analyzedTrends);
      return analyzedTrends;
    } catch (error) {
      console.error('Error fetching market trends:', error);
      return this.getMockMarketTrends(sector, timeRange);
    }
  }

  // Get economic indicators
  async getEconomicIndicators() {
    const cacheKey = 'economic_indicators';
    
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      // Get economic indicators from database
      const { data: indicators, error } = await supabase
        .from('economic_indicators')
        .select('*')
        .order('date', { ascending: false })
        .limit(10);

      if (error) throw error;

      const analyzedIndicators = this.analyzeEconomicIndicators(indicators);
      this.setCache(cacheKey, analyzedIndicators);
      return analyzedIndicators;
    } catch (error) {
      console.error('Error fetching economic indicators:', error);
      return this.getMockEconomicIndicators();
    }
  }

  // Calculate deal valuation based on market data
  async calculateDealValuation(dealData, financialMetrics) {
    try {
      const [benchmarks, comps, trends, indicators] = await Promise.all([
        this.getIndustryBenchmarks(dealData.sector),
        this.getComparableCompanies(dealData),
        this.getMarketTrends(dealData.sector),
        this.getEconomicIndicators()
      ]);

      const valuation = {
        methods: {
          dcf: this.calculateDCFValuation(financialMetrics, trends, indicators),
          comparable: this.calculateComparableValuation(financialMetrics, comps),
          precedent: this.calculatePrecedentValuation(dealData, comps),
          asset: this.calculateAssetValuation(financialMetrics)
        },
        weightedAverage: 0,
        confidence: 0,
        factors: {
          marketConditions: this.assessMarketConditions(trends, indicators),
          industryOutlook: this.assessIndustryOutlook(benchmarks, trends),
          dealSpecific: this.assessDealSpecificFactors(dealData, financialMetrics)
        }
      };

      // Calculate weighted average
      const weights = { dcf: 0.4, comparable: 0.3, precedent: 0.2, asset: 0.1 };
      valuation.weightedAverage = Object.entries(weights).reduce((sum, [method, weight]) => {
        return sum + (valuation.methods[method]?.value || 0) * weight;
      }, 0);

      // Calculate confidence score
      valuation.confidence = this.calculateConfidenceScore(valuation, dealData);

      return valuation;
    } catch (error) {
      console.error('Error calculating deal valuation:', error);
      return null;
    }
  }

  // Helper methods
  calculateBenchmarkMetrics(benchmarks) {
    return {
      multipleRange: {
        low: benchmarks.avgMultiple * 0.7,
        high: benchmarks.avgMultiple * 1.3,
        median: benchmarks.avgMultiple
      },
      growthExpectations: {
        conservative: benchmarks.growthRate * 0.8,
        expected: benchmarks.growthRate,
        aggressive: benchmarks.growthRate * 1.2
      },
      riskFactors: {
        low: benchmarks.riskScore < 0.3,
        medium: benchmarks.riskScore >= 0.3 && benchmarks.riskScore < 0.6,
        high: benchmarks.riskScore >= 0.6
      }
    };
  }

  calculateRelevanceScore(company, dealData) {
    let score = 0;
    
    // Size relevance (40% weight)
    const sizeDiff = Math.abs(company.market_cap - dealData.deal_size_usd) / dealData.deal_size_usd;
    score += (1 - Math.min(sizeDiff, 1)) * 0.4;
    
    // Sector relevance (30% weight)
    if (company.sector === dealData.sector) score += 0.3;
    
    // Geographic relevance (20% weight)
    if (company.region === dealData.location?.split(',')[1]?.trim()) score += 0.2;
    
    // Financial similarity (10% weight)
    const marginDiff = Math.abs(company.ebitda_margin - (dealData.ebitda_margin || 0)) / 100;
    score += (1 - Math.min(marginDiff, 1)) * 0.1;
    
    return score;
  }

  calculateCompanyMetrics(company) {
    return {
      evEbitda: company.enterprise_value / company.ebitda,
      priceToBook: company.market_cap / company.book_value,
      returnOnEquity: company.net_income / company.equity,
      debtToEquity: company.total_debt / company.equity
    };
  }

  analyzeTrends(trends) {
    if (!trends || trends.length < 2) return null;

    const values = trends.map(t => t.value);
    const dates = trends.map(t => new Date(t.date));

    return {
      trend: this.calculateTrend(values),
      volatility: this.calculateVolatility(values),
      seasonality: this.detectSeasonality(values),
      forecast: this.generateForecast(values, dates),
      confidence: this.calculateTrendConfidence(values)
    };
  }

  calculateTrend(values) {
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, i) => sum + val * i, 0);
    const sumX2 = values.reduce((sum, val, i) => sum + i * i, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return { slope, intercept, direction: slope > 0 ? 'up' : 'down' };
  }

  calculateVolatility(values) {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  detectSeasonality(values) {
    // Simple seasonality detection
    if (values.length < 12) return null;

    const quarterlyAverages = [];
    for (let i = 0; i < 4; i++) {
      const quarterValues = values.filter((_, index) => index % 4 === i);
      quarterlyAverages.push(quarterlyAverages.reduce((sum, val) => sum + val, 0) / quarterValues.length);
    }

    const variance = this.calculateVolatility(quarterlyAverages);
    return variance > 0.1 ? 'seasonal' : 'non-seasonal';
  }

  generateForecast(values, dates, periods = 12) {
    const trend = this.calculateTrend(values);
    const lastDate = dates[dates.length - 1];
    
    const forecast = [];
    for (let i = 1; i <= periods; i++) {
      const forecastDate = new Date(lastDate);
      forecastDate.setMonth(forecastDate.getMonth() + i);
      
      const forecastValue = trend.intercept + trend.slope * (values.length + i - 1);
      forecast.push({
        date: forecastDate.toISOString(),
        value: Math.max(0, forecastValue),
        confidence: Math.max(0.5, 1 - (i * 0.05))
      });
    }
    
    return forecast;
  }

  calculateTrendConfidence(values) {
    const trend = this.calculateTrend(values);
    const volatility = this.calculateVolatility(values);
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    
    // Higher confidence for more data points and lower volatility
    const dataPointsFactor = Math.min(values.length / 24, 1);
    const volatilityFactor = Math.max(0, 1 - (volatility / mean));
    
    return (dataPointsFactor + volatilityFactor) / 2;
  }

  analyzeEconomicIndicators(indicators) {
    return {
      gdpGrowth: this.findLatestIndicator(indicators, 'gdp_growth'),
      inflation: this.findLatestIndicator(indicators, 'inflation_rate'),
      interestRate: this.findLatestIndicator(indicators, 'federal_funds_rate'),
      unemployment: this.findLatestIndicator(indicators, 'unemployment_rate'),
      consumerConfidence: this.findLatestIndicator(indicators, 'consumer_confidence'),
      marketSentiment: this.calculateMarketSentiment(indicators)
    };
  }

  findLatestIndicator(indicators, type) {
    const indicator = indicators.find(i => i.type === type);
    return indicator ? {
      value: indicator.value,
      date: indicator.date,
      change: indicator.change,
      trend: indicator.change > 0 ? 'up' : 'down'
    } : null;
  }

  calculateMarketSentiment(indicators) {
    let sentiment = 0;
    let count = 0;

    indicators.forEach(indicator => {
      if (indicator.sentiment_score !== null) {
        sentiment += indicator.sentiment_score;
        count++;
      }
    });

    return count > 0 ? sentiment / count : 0.5;
  }

  // Valuation methods
  calculateDCFValuation(financialMetrics, trends, indicators) {
    const revenue = financialMetrics.revenue?.value || 0;
    const ebitda = financialMetrics.ebitda?.value || 0;
    const growthRate = financialMetrics.growth_rate?.value || 0;
    
    // Adjust growth rate based on market trends
    const marketGrowthAdjustment = trends?.trend?.slope || 0;
    const adjustedGrowthRate = Math.max(0, growthRate + marketGrowthAdjustment);
    
    // Calculate WACC based on economic indicators
    const riskFreeRate = indicators?.interestRate?.value || 0.03;
    const marketRiskPremium = 0.06;
    const beta = 1.2; // Industry average
    const costOfEquity = riskFreeRate + beta * marketRiskPremium;
    const costOfDebt = riskFreeRate + 0.02;
    const wacc = costOfEquity * 0.7 + costOfDebt * 0.3;
    
    // DCF calculation
    const terminalValue = ebitda * (1 + adjustedGrowthRate) / (wacc - adjustedGrowthRate);
    const presentValue = terminalValue / Math.pow(1 + wacc, 5);
    
    return {
      value: presentValue,
      method: 'DCF',
      assumptions: {
        growthRate: adjustedGrowthRate,
        wacc: wacc,
        terminalValue: terminalValue
      }
    };
  }

  calculateComparableValuation(financialMetrics, comps) {
    if (!comps || comps.length === 0) return null;

    const ebitda = financialMetrics.ebitda?.value || 0;
    const revenue = financialMetrics.revenue?.value || 0;
    
    // Calculate average multiples
    const evEbitdaMultiples = comps.map(c => c.ev_ebitda).filter(v => v > 0);
    const avgEvEbitda = evEbitdaMultiples.reduce((sum, val) => sum + val, 0) / evEbitdaMultiples.length;
    
    const priceToSalesMultiples = comps.map(c => c.price_to_sales).filter(v => v > 0);
    const avgPriceToSales = priceToSalesMultiples.reduce((sum, val) => sum + val, 0) / priceToSalesMultiples.length;
    
    const evEbitdaValue = ebitda * avgEvEbitda;
    const priceToSalesValue = revenue * avgPriceToSales;
    
    return {
      value: (evEbitdaValue + priceToSalesValue) / 2,
      method: 'Comparable',
      multiples: {
        evEbitda: avgEvEbitda,
        priceToSales: avgPriceToSales
      }
    };
  }

  calculatePrecedentValuation(dealData, comps) {
    if (!comps || comps.length === 0) return null;

    const relevantComps = comps.filter(c => c.deal_size && c.deal_size > dealData.deal_size_usd * 0.5);
    
    if (relevantComps.length === 0) return null;

    const multiples = relevantComps.map(c => c.deal_value / c.ebitda).filter(v => v > 0);
    const avgMultiple = multiples.reduce((sum, val) => sum + val, 0) / multiples.length;
    
    const ebitda = dealData.ebitda || 0;
    const value = ebitda * avgMultiple;
    
    return {
      value: value,
      method: 'Precedent',
      multiple: avgMultiple,
      compCount: relevantComps.length
    };
  }

  calculateAssetValuation(financialMetrics) {
    const assets = financialMetrics.total_assets?.value || 0;
    const liabilities = financialMetrics.total_liabilities?.value || 0;
    const bookValue = assets - liabilities;
    
    // Apply industry-specific adjustments
    const adjustmentFactor = 0.8; // Conservative adjustment
    const adjustedValue = bookValue * adjustmentFactor;
    
    return {
      value: adjustedValue,
      method: 'Asset',
      bookValue: bookValue,
      adjustmentFactor: adjustmentFactor
    };
  }

  // Assessment methods
  assessMarketConditions(trends, indicators) {
    let score = 0.5; // Neutral baseline
    
    // Trend analysis
    if (trends?.trend?.direction === 'up') score += 0.2;
    if (trends?.trend?.direction === 'down') score -= 0.2;
    
    // Economic indicators
    if (indicators?.gdpGrowth?.trend === 'up') score += 0.1;
    if (indicators?.inflation?.value < 0.03) score += 0.1;
    if (indicators?.interestRate?.value < 0.05) score += 0.1;
    
    return {
      score: Math.max(0, Math.min(1, score)),
      factors: {
        trendDirection: trends?.trend?.direction,
        gdpGrowth: indicators?.gdpGrowth?.trend,
        inflation: indicators?.inflation?.value,
        interestRate: indicators?.interestRate?.value
      }
    };
  }

  assessIndustryOutlook(benchmarks, trends) {
    let score = 0.5;
    
    if (benchmarks?.growthRate > 0.05) score += 0.2;
    if (benchmarks?.riskScore < 0.4) score += 0.1;
    if (trends?.trend?.direction === 'up') score += 0.2;
    
    return {
      score: Math.max(0, Math.min(1, score)),
      factors: {
        growthRate: benchmarks?.growthRate,
        riskScore: benchmarks?.riskScore,
        trendDirection: trends?.trend?.direction
      }
    };
  }

  assessDealSpecificFactors(dealData, financialMetrics) {
    let score = 0.5;
    
    // Financial health
    const ebitdaMargin = financialMetrics.ebitda?.value / financialMetrics.revenue?.value || 0;
    if (ebitdaMargin > 0.15) score += 0.2;
    if (ebitdaMargin < 0.05) score -= 0.2;
    
    // Growth potential
    const growthRate = financialMetrics.growth_rate?.value || 0;
    if (growthRate > 0.1) score += 0.2;
    if (growthRate < 0) score -= 0.2;
    
    // Deal size
    if (dealData.deal_size_usd > 10000000) score += 0.1;
    
    return {
      score: Math.max(0, Math.min(1, score)),
      factors: {
        ebitdaMargin: ebitdaMargin,
        growthRate: growthRate,
        dealSize: dealData.deal_size_usd
      }
    };
  }

  calculateConfidenceScore(valuation, dealData) {
    let confidence = 0.5;
    
    // Data quality
    if (dealData.financial_metrics?.revenue?.confidence > 0.8) confidence += 0.1;
    if (dealData.financial_metrics?.ebitda?.confidence > 0.8) confidence += 0.1;
    
    // Market data availability
    if (valuation.factors.marketConditions.score > 0.7) confidence += 0.1;
    if (valuation.factors.industryOutlook.score > 0.7) confidence += 0.1;
    
    // Valuation method agreement
    const values = Object.values(valuation.methods).map(m => m?.value).filter(v => v > 0);
    if (values.length > 1) {
      const variance = this.calculateVolatility(values);
      const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
      const coefficientOfVariation = variance / mean;
      if (coefficientOfVariation < 0.2) confidence += 0.1;
    }
    
    return Math.max(0, Math.min(1, confidence));
  }

  // Cache management
  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  isCacheValid(key) {
    const cached = this.cache.get(key);
    if (!cached) return false;
    
    return Date.now() - cached.timestamp < this.cacheTimeout;
  }

  // Mock data fallbacks
  getMockComparableCompanies(dealData) {
    return [
      {
        id: 1,
        name: 'Comp A',
        sector: dealData.sector,
        market_cap: dealData.deal_size_usd * 1.2,
        enterprise_value: dealData.deal_size_usd * 1.5,
        ebitda: dealData.deal_size_usd * 0.15,
        revenue: dealData.deal_size_usd * 2,
        relevanceScore: 0.85
      },
      {
        id: 2,
        name: 'Comp B',
        sector: dealData.sector,
        market_cap: dealData.deal_size_usd * 0.8,
        enterprise_value: dealData.deal_size_usd * 1.0,
        ebitda: dealData.deal_size_usd * 0.12,
        revenue: dealData.deal_size_usd * 1.6,
        relevanceScore: 0.75
      }
    ];
  }

  getMockMarketTrends(sector, timeRange) {
    return {
      trend: { slope: 0.02, intercept: 100, direction: 'up' },
      volatility: 0.15,
      seasonality: 'non-seasonal',
      forecast: [],
      confidence: 0.7
    };
  }

  getMockEconomicIndicators() {
    return {
      gdpGrowth: { value: 0.025, trend: 'up' },
      inflation: { value: 0.028, trend: 'down' },
      interestRate: { value: 0.045, trend: 'up' },
      unemployment: { value: 0.035, trend: 'down' },
      consumerConfidence: { value: 0.65, trend: 'up' },
      marketSentiment: 0.6
    };
  }

  getDateRange(timeRange) {
    const now = new Date();
    switch (timeRange) {
      case '3m':
        return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate()).toISOString();
      case '6m':
        return new Date(now.getFullYear(), now.getMonth() - 6, now.getDate()).toISOString();
      case '1y':
        return new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()).toISOString();
      case '2y':
        return new Date(now.getFullYear() - 2, now.getMonth(), now.getDate()).toISOString();
      default:
        return new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()).toISOString();
    }
  }
}

export default new MarketDataService(); 