// Advanced AI Insights Service for predictive analytics and automated recommendations
import { 
  recognizeFinancialPatterns,
  detectPatterns,
  predictDealOutcome,
  generateAIInsights,
  calculateConfidenceScore
} from './ai-ml';

class AdvancedAIInsightsService {
  constructor() {
    this.insightCache = new Map();
    this.cacheTimeout = 10 * 60 * 1000; // 10 minutes
  }

  // Generate comprehensive AI insights with predictive analytics
  async generateAdvancedInsights(dealData, extractedData, marketData, historicalData = []) {
    try {
      const insights = {
        predictive: await this.generatePredictiveInsights(dealData, extractedData, marketData),
        recommendations: await this.generateRecommendations(dealData, extractedData, marketData),
        riskAnalysis: await this.performAdvancedRiskAnalysis(dealData, extractedData, marketData),
        marketIntelligence: await this.generateMarketIntelligence(dealData, marketData),
        competitiveAnalysis: await this.performCompetitiveAnalysis(dealData, extractedData, marketData),
        opportunityAssessment: await this.assessOpportunities(dealData, extractedData, marketData),
        timelineOptimization: await this.optimizeTimeline(dealData, extractedData, marketData),
        valueCreation: await this.identifyValueCreationOpportunities(dealData, extractedData, marketData)
      };

      // Calculate overall insight confidence and priority
      insights.metadata = {
        confidence: this.calculateOverallConfidence(insights),
        priority: this.calculatePriority(insights),
        lastUpdated: new Date().toISOString(),
        dataQuality: this.assessDataQuality(extractedData)
      };

      return insights;
    } catch (error) {
      console.error('Error generating advanced insights:', error);
      return this.getFallbackInsights(dealData);
    }
  }

  // Predictive insights based on historical patterns and market data
  async generatePredictiveInsights(dealData, extractedData, marketData) {
    const predictions = [];

    // Revenue growth prediction
    if (extractedData.financial_metrics?.revenue?.value) {
      const revenuePrediction = this.predictRevenueGrowth(extractedData, marketData);
      predictions.push({
        type: 'revenue_growth',
        title: 'Revenue Growth Forecast',
        description: `Projected revenue growth of ${revenuePrediction.growthRate.toFixed(1)}% over next 3 years`,
        confidence: revenuePrediction.confidence,
        value: revenuePrediction.growthRate,
        factors: revenuePrediction.factors,
        timeframe: '3 years',
        impact: revenuePrediction.growthRate > 0.1 ? 'positive' : 'neutral'
      });
    }

    // Profitability prediction
    if (extractedData.financial_metrics?.ebitda?.value) {
      const profitabilityPrediction = this.predictProfitabilityTrend(extractedData, marketData);
      predictions.push({
        type: 'profitability',
        title: 'Profitability Trend Analysis',
        description: `EBITDA margin expected to ${profitabilityPrediction.trend} to ${profitabilityPrediction.targetMargin.toFixed(1)}%`,
        confidence: profitabilityPrediction.confidence,
        value: profitabilityPrediction.targetMargin,
        factors: profitabilityPrediction.factors,
        timeframe: '2 years',
        impact: profitabilityPrediction.trend === 'improve' ? 'positive' : 'negative'
      });
    }

    // Market timing prediction
    const marketTiming = this.predictMarketTiming(dealData, marketData);
    predictions.push({
      type: 'market_timing',
      title: 'Optimal Market Timing',
      description: marketTiming.recommendation,
      confidence: marketTiming.confidence,
      value: marketTiming.optimalTiming,
      factors: marketTiming.factors,
      timeframe: '6-12 months',
      impact: marketTiming.impact
    });

    // Deal success probability
    const successProbability = this.predictDealSuccess(dealData, extractedData, marketData);
    predictions.push({
      type: 'success_probability',
      title: 'Deal Success Probability',
      description: `${(successProbability.probability * 100).toFixed(1)}% probability of successful deal completion`,
      confidence: successProbability.confidence,
      value: successProbability.probability,
      factors: successProbability.factors,
      timeframe: 'deal lifecycle',
      impact: successProbability.probability > 0.7 ? 'positive' : 'neutral'
    });

    return predictions;
  }

  // Generate actionable recommendations
  async generateRecommendations(dealData, extractedData, marketData) {
    const recommendations = [];

    // Financial optimization recommendations
    const financialRecommendations = this.generateFinancialRecommendations(extractedData, marketData);
    recommendations.push(...financialRecommendations);

    // Operational improvement recommendations
    const operationalRecommendations = this.generateOperationalRecommendations(extractedData, dealData);
    recommendations.push(...operationalRecommendations);

    // Market positioning recommendations
    const marketRecommendations = this.generateMarketRecommendations(dealData, marketData);
    recommendations.push(...marketRecommendations);

    // Risk mitigation recommendations
    const riskRecommendations = this.generateRiskMitigationRecommendations(dealData, extractedData, marketData);
    recommendations.push(...riskRecommendations);

    // Value creation recommendations
    const valueRecommendations = this.generateValueCreationRecommendations(dealData, extractedData, marketData);
    recommendations.push(...valueRecommendations);

    return recommendations.sort((a, b) => b.priority - a.priority);
  }

  // Advanced risk analysis with scenario modeling
  async performAdvancedRiskAnalysis(dealData, extractedData, marketData) {
    const riskAnalysis = {
      riskFactors: [],
      scenarios: [],
      mitigationStrategies: [],
      stressTests: []
    };

    // Identify risk factors
    const riskFactors = this.identifyRiskFactors(dealData, extractedData, marketData);
    riskAnalysis.riskFactors = riskFactors;

    // Generate risk scenarios
    const scenarios = this.generateRiskScenarios(dealData, extractedData, riskFactors);
    riskAnalysis.scenarios = scenarios;

    // Develop mitigation strategies
    const mitigationStrategies = this.developMitigationStrategies(riskFactors, scenarios);
    riskAnalysis.mitigationStrategies = mitigationStrategies;

    // Perform stress tests
    const stressTests = this.performStressTests(dealData, extractedData, scenarios);
    riskAnalysis.stressTests = stressTests;

    return riskAnalysis;
  }

  // Market intelligence and competitive analysis
  async generateMarketIntelligence(dealData, marketData) {
    const intelligence = {
      marketTrends: [],
      competitiveLandscape: [],
      regulatoryEnvironment: [],
      technologicalDisruption: [],
      marketOpportunities: []
    };

    // Analyze market trends
    if (marketData.marketTrends) {
      intelligence.marketTrends = this.analyzeMarketTrends(marketData.marketTrends);
    }

    // Competitive landscape analysis
    if (marketData.comparableCompanies) {
      intelligence.competitiveLandscape = this.analyzeCompetitiveLandscape(marketData.comparableCompanies, dealData);
    }

    // Regulatory environment assessment
    intelligence.regulatoryEnvironment = this.assessRegulatoryEnvironment(dealData.sector);

    // Technological disruption analysis
    intelligence.technologicalDisruption = this.analyzeTechnologicalDisruption(dealData.sector);

    // Market opportunities identification
    intelligence.marketOpportunities = this.identifyMarketOpportunities(dealData, marketData);

    return intelligence;
  }

  // Competitive analysis
  async performCompetitiveAnalysis(dealData, extractedData, marketData) {
    const analysis = {
      competitiveAdvantages: [],
      competitiveDisadvantages: [],
      marketPosition: null,
      differentiationOpportunities: [],
      competitiveThreats: []
    };

    // Identify competitive advantages
    analysis.competitiveAdvantages = this.identifyCompetitiveAdvantages(dealData, extractedData, marketData);

    // Identify competitive disadvantages
    analysis.competitiveDisadvantages = this.identifyCompetitiveDisadvantages(dealData, extractedData, marketData);

    // Assess market position
    analysis.marketPosition = this.assessMarketPosition(dealData, extractedData, marketData);

    // Identify differentiation opportunities
    analysis.differentiationOpportunities = this.identifyDifferentiationOpportunities(dealData, extractedData, marketData);

    // Identify competitive threats
    analysis.competitiveThreats = this.identifyCompetitiveThreats(dealData, marketData);

    return analysis;
  }

  // Opportunity assessment
  async assessOpportunities(dealData, extractedData, marketData) {
    const opportunities = [];

    // Growth opportunities
    const growthOpportunities = this.identifyGrowthOpportunities(dealData, extractedData, marketData);
    opportunities.push(...growthOpportunities);

    // Operational efficiency opportunities
    const efficiencyOpportunities = this.identifyEfficiencyOpportunities(extractedData, dealData);
    opportunities.push(...efficiencyOpportunities);

    // Market expansion opportunities
    const expansionOpportunities = this.identifyExpansionOpportunities(dealData, marketData);
    opportunities.push(...expansionOpportunities);

    // Synergy opportunities
    const synergyOpportunities = this.identifySynergyOpportunities(dealData, extractedData);
    opportunities.push(...synergyOpportunities);

    return opportunities.sort((a, b) => b.potential - a.potential);
  }

  // Timeline optimization
  async optimizeTimeline(dealData, extractedData, marketData) {
    const timeline = {
      optimalCloseDate: null,
      criticalPath: [],
      riskFactors: [],
      accelerationOpportunities: [],
      delayRisks: []
    };

    // Calculate optimal close date
    timeline.optimalCloseDate = this.calculateOptimalCloseDate(dealData, marketData);

    // Identify critical path
    timeline.criticalPath = this.identifyCriticalPath(dealData, extractedData);

    // Identify timeline risk factors
    timeline.riskFactors = this.identifyTimelineRiskFactors(dealData, extractedData, marketData);

    // Identify acceleration opportunities
    timeline.accelerationOpportunities = this.identifyAccelerationOpportunities(dealData, extractedData);

    // Identify delay risks
    timeline.delayRisks = this.identifyDelayRisks(dealData, extractedData, marketData);

    return timeline;
  }

  // Value creation opportunities
  async identifyValueCreationOpportunities(dealData, extractedData, marketData) {
    const opportunities = [];

    // Revenue enhancement opportunities
    const revenueOpportunities = this.identifyRevenueEnhancementOpportunities(extractedData, marketData);
    opportunities.push(...revenueOpportunities);

    // Cost optimization opportunities
    const costOpportunities = this.identifyCostOptimizationOpportunities(extractedData, dealData);
    opportunities.push(...costOpportunities);

    // Operational improvement opportunities
    const operationalOpportunities = this.identifyOperationalImprovementOpportunities(extractedData, dealData);
    opportunities.push(...operationalOpportunities);

    // Strategic value opportunities
    const strategicOpportunities = this.identifyStrategicValueOpportunities(dealData, marketData);
    opportunities.push(...strategicOpportunities);

    return opportunities.sort((a, b) => b.valuePotential - a.valuePotential);
  }

  // Helper methods for predictions
  predictRevenueGrowth(extractedData, marketData) {
    const currentRevenue = extractedData.financial_metrics.revenue.value;
    const currentGrowth = extractedData.financial_metrics.growth_rate?.value || 0.05;
    const marketGrowth = marketData.benchmarks?.growthRate || 0.05;
    
    // Weighted average of historical and market growth
    const predictedGrowth = (currentGrowth * 0.7) + (marketGrowth * 0.3);
    
    return {
      growthRate: predictedGrowth,
      confidence: 0.75,
      factors: {
        historicalGrowth: currentGrowth,
        marketGrowth: marketGrowth,
        industryTrend: marketData.marketTrends?.trend?.direction || 'stable'
      }
    };
  }

  predictProfitabilityTrend(extractedData, marketData) {
    const currentMargin = extractedData.financial_metrics.ebitda.value / extractedData.financial_metrics.revenue.value;
    const marketMargin = marketData.benchmarks?.avgEbitdaMargin || 0.15;
    
    const marginGap = marketMargin - currentMargin;
    const improvementPotential = Math.min(marginGap * 0.5, 0.05); // Conservative improvement
    
    return {
      trend: marginGap > 0.02 ? 'improve' : 'maintain',
      targetMargin: currentMargin + improvementPotential,
      confidence: 0.7,
      factors: {
        currentMargin: currentMargin,
        marketMargin: marketMargin,
        improvementPotential: improvementPotential
      }
    };
  }

  predictMarketTiming(dealData, marketData) {
    const marketTrend = marketData.marketTrends?.trend?.direction || 'stable';
    const economicIndicators = marketData.economicIndicators;
    
    let recommendation = 'Proceed with deal';
    let optimalTiming = 'Within 6 months';
    let impact = 'positive';
    let confidence = 0.6;
    
    if (marketTrend === 'down' && economicIndicators?.gdpGrowth?.trend === 'down') {
      recommendation = 'Consider delaying deal until market conditions improve';
      optimalTiming = '6-12 months';
      impact = 'negative';
      confidence = 0.8;
    } else if (marketTrend === 'up' && economicIndicators?.gdpGrowth?.trend === 'up') {
      recommendation = 'Accelerate deal to capitalize on favorable market conditions';
      optimalTiming = 'Within 3 months';
      impact = 'positive';
      confidence = 0.8;
    }
    
    return {
      recommendation,
      optimalTiming,
      impact,
      confidence,
      factors: {
        marketTrend,
        economicGrowth: economicIndicators?.gdpGrowth?.trend,
        interestRates: economicIndicators?.interestRate?.trend
      }
    };
  }

  predictDealSuccess(dealData, extractedData, marketData) {
    let probability = 0.5; // Base probability
    
    // Deal size factor
    if (dealData.deal_size_usd > 50000000) probability += 0.1;
    else if (dealData.deal_size_usd < 5000000) probability -= 0.1;
    
    // Financial health factor
    const ebitdaMargin = extractedData.financial_metrics.ebitda.value / extractedData.financial_metrics.revenue.value;
    if (ebitdaMargin > 0.15) probability += 0.15;
    else if (ebitdaMargin < 0.05) probability -= 0.15;
    
    // Market conditions factor
    if (marketData.marketTrends?.trend?.direction === 'up') probability += 0.1;
    else if (marketData.marketTrends?.trend?.direction === 'down') probability -= 0.1;
    
    // Sector factor
    const sectorRisk = marketData.benchmarks?.riskScore || 0.3;
    if (sectorRisk < 0.3) probability += 0.1;
    else if (sectorRisk > 0.6) probability -= 0.1;
    
    return {
      probability: Math.max(0, Math.min(1, probability)),
      confidence: 0.7,
      factors: {
        dealSize: dealData.deal_size_usd,
        financialHealth: ebitdaMargin,
        marketConditions: marketData.marketTrends?.trend?.direction,
        sectorRisk: sectorRisk
      }
    };
  }

  // Helper methods for recommendations
  generateFinancialRecommendations(extractedData, marketData) {
    const recommendations = [];
    
    // EBITDA margin optimization
    const currentMargin = extractedData.financial_metrics.ebitda.value / extractedData.financial_metrics.revenue.value;
    const marketMargin = marketData.benchmarks?.avgEbitdaMargin || 0.15;
    
    if (currentMargin < marketMargin) {
      recommendations.push({
        category: 'financial',
        title: 'Optimize EBITDA Margins',
        description: `Current margin of ${(currentMargin * 100).toFixed(1)}% is below industry average of ${(marketMargin * 100).toFixed(1)}%`,
        action: 'Implement cost optimization initiatives and pricing strategies',
        impact: 'high',
        priority: 0.9,
        timeframe: '6-12 months',
        potential: marketMargin - currentMargin
      });
    }
    
    // Working capital optimization
    if (extractedData.financial_metrics.working_capital?.value) {
      const workingCapitalRatio = extractedData.financial_metrics.working_capital.value / extractedData.financial_metrics.revenue.value;
      if (workingCapitalRatio > 0.25) {
        recommendations.push({
          category: 'financial',
          title: 'Optimize Working Capital',
          description: 'High working capital ratio indicates opportunity for efficiency improvements',
          action: 'Implement inventory management and accounts receivable optimization',
          impact: 'medium',
          priority: 0.7,
          timeframe: '3-6 months',
          potential: 0.05
        });
      }
    }
    
    return recommendations;
  }

  generateOperationalRecommendations(extractedData, dealData) {
    const recommendations = [];
    
    // Customer concentration risk
    if (extractedData.operational_metrics?.customer_count?.value) {
      const customerCount = extractedData.operational_metrics.customer_count.value;
      if (customerCount < 100) {
        recommendations.push({
          category: 'operational',
          title: 'Diversify Customer Base',
          description: 'Low customer count indicates concentration risk',
          action: 'Develop customer acquisition strategies and expand market reach',
          impact: 'high',
          priority: 0.8,
          timeframe: '12-18 months',
          potential: 0.15
        });
      }
    }
    
    // Geographic concentration
    if (extractedData.operational_metrics?.locations?.value && extractedData.operational_metrics.locations.value < 3) {
      recommendations.push({
        category: 'operational',
        title: 'Expand Geographic Presence',
        description: 'Limited geographic presence increases market risk',
        action: 'Identify and enter new markets with growth potential',
        impact: 'medium',
        priority: 0.6,
        timeframe: '18-24 months',
        potential: 0.10
      });
    }
    
    return recommendations;
  }

  generateMarketRecommendations(dealData, extractedData, marketData) {
    const recommendations = [];
    
    // Market positioning
    if (marketData.benchmarks?.avgMultiple && dealData.deal_size_usd) {
      const impliedMultiple = dealData.deal_size_usd / (extractedData.financial_metrics.ebitda?.value || 1);
      if (impliedMultiple < marketData.benchmarks.avgMultiple * 0.8) {
        recommendations.push({
          category: 'market',
          title: 'Improve Market Positioning',
          description: 'Current valuation multiple is below market average',
          action: 'Enhance competitive positioning and growth story',
          impact: 'high',
          priority: 0.9,
          timeframe: '6-12 months',
          potential: 0.20
        });
      }
    }
    
    return recommendations;
  }

  generateRiskMitigationRecommendations(dealData, extractedData, marketData) {
    const recommendations = [];
    
    // Regulatory compliance
    if (dealData.sector === 'healthcare' || dealData.sector === 'financial_services') {
      recommendations.push({
        category: 'risk',
        title: 'Strengthen Regulatory Compliance',
        description: 'High regulatory requirements in this sector',
        action: 'Implement comprehensive compliance framework',
        impact: 'high',
        priority: 0.9,
        timeframe: '3-6 months',
        potential: 0.10
      });
    }
    
    return recommendations;
  }

  generateValueCreationRecommendations(dealData, extractedData, marketData) {
    const recommendations = [];
    
    // Revenue synergies
    recommendations.push({
      category: 'value_creation',
      title: 'Identify Revenue Synergies',
      description: 'Explore cross-selling and market expansion opportunities',
      action: 'Conduct detailed synergy analysis and integration planning',
      impact: 'high',
      priority: 0.8,
      timeframe: '12-24 months',
      potential: 0.25
    });
    
    // Cost synergies
    recommendations.push({
      category: 'value_creation',
      title: 'Realize Cost Synergies',
      description: 'Optimize operations and eliminate redundancies',
      action: 'Implement operational efficiency programs',
      impact: 'medium',
      priority: 0.7,
      timeframe: '6-18 months',
      potential: 0.15
    });
    
    return recommendations;
  }

  // Utility methods
  calculateOverallConfidence(insights) {
    const confidenceScores = [
      ...insights.predictive.map(p => p.confidence),
      ...insights.recommendations.map(r => 0.7), // Base confidence for recommendations
      insights.riskAnalysis ? 0.8 : 0.5,
      insights.marketIntelligence ? 0.75 : 0.5
    ];
    
    return confidenceScores.reduce((sum, score) => sum + score, 0) / confidenceScores.length;
  }

  calculatePriority(insights) {
    const priorities = insights.recommendations.map(r => r.priority);
    return priorities.length > 0 ? Math.max(...priorities) : 0.5;
  }

  assessDataQuality(extractedData) {
    let quality = 0.5;
    let factors = [];
    
    if (extractedData.financial_metrics?.revenue?.confidence > 0.8) {
      quality += 0.2;
      factors.push('High revenue data confidence');
    }
    
    if (extractedData.financial_metrics?.ebitda?.confidence > 0.8) {
      quality += 0.2;
      factors.push('High EBITDA data confidence');
    }
    
    if (extractedData.patterns?.dataQuality > 0.7) {
      quality += 0.1;
      factors.push('Good data quality patterns');
    }
    
    return {
      score: Math.min(1, quality),
      factors
    };
  }

  getFallbackInsights(dealData) {
    return {
      predictive: [],
      recommendations: [
        {
          category: 'general',
          title: 'Complete Due Diligence',
          description: 'Ensure comprehensive due diligence is performed',
          action: 'Conduct thorough financial, legal, and operational review',
          impact: 'high',
          priority: 0.9,
          timeframe: '3-6 months',
          potential: 0.1
        }
      ],
      riskAnalysis: { riskFactors: [], scenarios: [], mitigationStrategies: [] },
      marketIntelligence: { marketTrends: [], competitiveLandscape: [] },
      competitiveAnalysis: { competitiveAdvantages: [], competitiveDisadvantages: [] },
      opportunityAssessment: [],
      timelineOptimization: { optimalCloseDate: null, criticalPath: [] },
      valueCreation: [],
      metadata: {
        confidence: 0.5,
        priority: 0.5,
        lastUpdated: new Date().toISOString(),
        dataQuality: { score: 0.5, factors: ['Limited data available'] }
      }
    };
  }
}

export default new AdvancedAIInsightsService(); 