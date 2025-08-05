/**
 * Machine Learning Analytics Engine
 * Advanced predictive analytics and intelligent insights for deal sourcing
 * Includes lead scoring, deal success prediction, and market trend analysis
 */

import { v4 as uuidv4 } from 'uuid';
import { trackEvent } from '../../utils/analytics.js';

class MLAnalyticsEngine {
  constructor() {
    this.models = new Map();
    this.predictions = new Map();
    this.trainingData = new Map();
    this.featureEngineering = new FeatureEngineering();
    this.modelPerformance = new Map();
    
    this.initializeModels();
  }

  // Initialize ML models
  initializeModels() {
    // Lead Scoring Model
    this.registerModel({
      id: 'lead_scoring_v2',
      name: 'Advanced Lead Scoring',
      type: 'classification',
      algorithm: 'gradient_boosting',
      features: [
        'company_revenue', 'growth_rate', 'employee_count', 'market_position',
        'sector_performance', 'management_quality', 'product_differentiation',
        'customer_concentration', 'recurring_revenue_pct', 'gross_margins',
        'capital_efficiency', 'competitive_moat', 'esg_score', 'geography_score'
      ],
      target: 'lead_quality_score',
      accuracy: 0.87,
      precision: 0.82,
      recall: 0.91,
      lastTrained: new Date('2024-01-01'),
      version: '2.1'
    });

    // Deal Success Prediction Model
    this.registerModel({
      id: 'deal_success_prediction',
      name: 'Deal Success Predictor',
      type: 'binary_classification',
      algorithm: 'random_forest',
      features: [
        'lead_score', 'engagement_level', 'time_in_pipeline', 'competitor_count',
        'deal_size', 'sector_attractiveness', 'management_alignment', 'valuation_multiple',
        'market_timing', 'due_diligence_score', 'reference_calls_score', 'financing_risk'
      ],
      target: 'deal_success',
      accuracy: 0.79,
      precision: 0.73,
      recall: 0.85,
      lastTrained: new Date('2024-01-10'),
      version: '1.3'
    });

    // Market Trend Analysis Model
    this.registerModel({
      id: 'market_trend_analysis',
      name: 'Market Trend Analyzer',
      type: 'time_series',
      algorithm: 'lstm_neural_network',
      features: [
        'sector_performance', 'market_volatility', 'interest_rates', 'gdp_growth',
        'private_equity_dry_powder', 'valuation_multiples', 'exit_activity',
        'fundraising_activity', 'regulatory_changes', 'technology_disruption'
      ],
      target: 'sector_attractiveness',
      mape: 0.12, // Mean Absolute Percentage Error
      rmse: 0.08, // Root Mean Square Error
      lastTrained: new Date('2024-01-15'),
      version: '1.0'
    });

    // Valuation Model
    this.registerModel({
      id: 'enterprise_valuation',
      name: 'Enterprise Valuation Model',
      type: 'regression',
      algorithm: 'xgboost',
      features: [
        'revenue', 'ebitda', 'growth_rate', 'recurring_revenue_pct', 'gross_margins',
        'customer_concentration', 'market_size', 'competitive_position', 'management_quality',
        'sector_multiples', 'comparable_transactions', 'strategic_value'
      ],
      target: 'enterprise_value',
      r_squared: 0.84,
      mae: 0.15, // Mean Absolute Error
      lastTrained: new Date('2024-01-12'),
      version: '2.0'
    });

    console.log(`Initialized ${this.models.size} ML models`);
  }

  // Register ML model
  registerModel(config) {
    const model = {
      ...config,
      id: config.id || uuidv4(),
      registeredAt: new Date(),
      predictions: 0,
      totalInferenceTime: 0,
      status: 'active'
    };

    this.models.set(model.id, model);
    this.modelPerformance.set(model.id, {
      predictions: 0,
      averageInferenceTime: 0,
      accuracyOverTime: [],
      featureImportance: this.calculateFeatureImportance(model.features)
    });
  }

  // Generate advanced lead score
  async generateLeadScore(prospectData, userId) {
    const model = this.models.get('lead_scoring_v2');
    if (!model) {
      throw new Error('Lead scoring model not available');
    }

    const startTime = Date.now();
    
    try {
      // Engineer features
      const features = this.featureEngineering.extractLeadScoringFeatures(prospectData);
      
      // Make prediction
      const prediction = await this.predict(model.id, features);
      
      // Calculate confidence intervals
      const confidence = this.calculateConfidenceInterval(prediction, model);
      
      // Generate explanations
      const explanations = this.generatePredictionExplanation(features, prediction, model);
      
      // Update model performance metrics
      this.updateModelMetrics(model.id, Date.now() - startTime);
      
      // Track analytics
      trackEvent('ml_prediction', {
        modelId: model.id,
        predictionType: 'lead_scoring',
        score: prediction.score,
        confidence: confidence.level,
        userId,
        timestamp: Date.now()
      });

      return {
        score: Math.round(prediction.score),
        confidence: confidence,
        explanations: explanations,
        modelVersion: model.version,
        predictedAt: new Date()
      };
    } catch (error) {
      console.error('Lead scoring prediction failed:', error);
      // Fallback to rule-based scoring
      return this.fallbackLeadScoring(prospectData);
    }
  }

  // Predict deal success probability
  async predictDealSuccess(dealData, userId) {
    const model = this.models.get('deal_success_prediction');
    if (!model) {
      throw new Error('Deal success prediction model not available');
    }

    const features = this.featureEngineering.extractDealSuccessFeatures(dealData);
    const prediction = await this.predict(model.id, features);
    
    const riskFactors = this.identifyRiskFactors(features, prediction);
    const recommendations = this.generateSuccessRecommendations(features, prediction);

    return {
      successProbability: prediction.probability,
      confidence: prediction.confidence,
      riskFactors: riskFactors,
      recommendations: recommendations,
      predictedAt: new Date(),
      modelVersion: model.version
    };
  }

  // Analyze market trends
  async analyzeMarketTrends(sector, timeframe = '12M', userId) {
    const model = this.models.get('market_trend_analysis');
    if (!model) {
      throw new Error('Market trend analysis model not available');
    }

    const marketData = await this.getMarketData(sector, timeframe);
    const features = this.featureEngineering.extractMarketFeatures(marketData);
    
    const trends = await this.predict(model.id, features);
    const forecast = await this.generateForecast(sector, features, 6); // 6 month forecast
    
    return {
      sector,
      currentTrend: trends.trend,
      attractivenessScore: trends.attractiveness,
      forecast: forecast,
      keyDrivers: this.identifyTrendDrivers(features, trends),
      risks: this.assessMarketRisks(features),
      opportunities: this.identifyOpportunities(features, trends),
      analyzedAt: new Date()
    };
  }

  // Generate enterprise valuation
  async generateValuation(companyData, userId) {
    const model = this.models.get('enterprise_valuation');
    if (!model) {
      throw new Error('Valuation model not available');
    }

    const features = this.featureEngineering.extractValuationFeatures(companyData);
    const prediction = await this.predict(model.id, features);
    
    // Generate valuation range
    const valuationRange = this.calculateValuationRange(prediction, features);
    
    // Compare with market multiples
    const marketComparables = await this.getMarketComparables(companyData.sector);
    
    return {
      enterpriseValue: prediction.value,
      valuationRange: valuationRange,
      confidence: prediction.confidence,
      methodology: 'ML-enhanced DCF with market multiples',
      marketComparables: marketComparables,
      assumptions: this.getValuationAssumptions(features),
      sensitivityAnalysis: this.performSensitivityAnalysis(features, prediction),
      valuedAt: new Date()
    };
  }

  // Make prediction using specified model
  async predict(modelId, features) {
    const model = this.models.get(modelId);
    if (!model) {
      throw new Error(`Model not found: ${modelId}`);
    }

    // Simulate ML prediction (in production, this would call actual ML service)
    const prediction = this.simulateMLPrediction(model, features);
    
    // Store prediction for model monitoring
    const predictionId = uuidv4();
    this.predictions.set(predictionId, {
      id: predictionId,
      modelId: modelId,
      features: features,
      prediction: prediction,
      timestamp: new Date()
    });

    return prediction;
  }

  // Simulate ML prediction for demonstration
  simulateMLPrediction(model, features) {
    switch (model.type) {
      case 'classification':
        return this.simulateClassification(model, features);
      case 'binary_classification':
        return this.simulateBinaryClassification(model, features);
      case 'regression':
        return this.simulateRegression(model, features);
      case 'time_series':
        return this.simulateTimeSeries(model, features);
      default:
        throw new Error(`Unsupported model type: ${model.type}`);
    }
  }

  // Simulate classification prediction
  simulateClassification(model, features) {
    // Weighted score based on feature values
    let score = 50; // Base score
    
    // Add randomness and feature-based adjustments
    Object.entries(features).forEach(([feature, value]) => {
      const weight = this.getFeatureWeight(feature);
      const normalizedValue = this.normalizeFeatureValue(feature, value);
      score += normalizedValue * weight;
    });
    
    // Add model accuracy-based noise
    const noise = (Math.random() - 0.5) * (100 - model.accuracy * 100) * 0.1;
    score = Math.max(0, Math.min(100, score + noise));
    
    return {
      score: score,
      confidence: model.accuracy + (Math.random() - 0.5) * 0.1,
      class: score >= 70 ? 'high_quality' : score >= 50 ? 'medium_quality' : 'low_quality'
    };
  }

  // Simulate binary classification
  simulateBinaryClassification(model, features) {
    const score = this.simulateClassification(model, features).score;
    const probability = score / 100;
    
    return {
      probability: probability,
      prediction: probability >= 0.5 ? 'success' : 'failure',
      confidence: Math.abs(probability - 0.5) * 2
    };
  }

  // Simulate regression prediction
  simulateRegression(model, features) {
    // Base value from features
    let value = 0;
    
    Object.entries(features).forEach(([feature, featureValue]) => {
      const coefficient = this.getFeatureCoefficient(feature);
      value += featureValue * coefficient;
    });
    
    // Add model uncertainty
    const uncertainty = value * (1 - model.r_squared) * (Math.random() - 0.5) * 0.2;
    value += uncertainty;
    
    return {
      value: Math.max(0, value),
      confidence: model.r_squared,
      uncertainty: Math.abs(uncertainty)
    };
  }

  // Simulate time series prediction
  simulateTimeSeries(model, features) {
    const trend = features.recent_trend || 0;
    const seasonality = Math.sin(Date.now() / (1000 * 60 * 60 * 24 * 30)) * 0.1; // Monthly seasonality
    const prediction = trend + seasonality + (Math.random() - 0.5) * 0.05;
    
    return {
      trend: prediction,
      attractiveness: Math.max(0, Math.min(1, 0.5 + prediction)),
      seasonality: seasonality
    };
  }

  // Get feature weight for scoring
  getFeatureWeight(feature) {
    const weights = {
      company_revenue: 0.15,
      growth_rate: 0.20,
      employee_count: 0.08,
      market_position: 0.12,
      sector_performance: 0.10,
      management_quality: 0.15,
      recurring_revenue_pct: 0.12,
      gross_margins: 0.08
    };
    return weights[feature] || 0.05;
  }

  // Normalize feature value
  normalizeFeatureValue(feature, value) {
    // Simple normalization - in production would use proper scaling
    if (typeof value === 'number') {
      return Math.min(10, Math.max(-10, value / 10));
    }
    return 0;
  }

  // Get feature coefficient for regression
  getFeatureCoefficient(feature) {
    const coefficients = {
      revenue: 2.5,
      ebitda: 8.0,
      growth_rate: 0.5,
      recurring_revenue_pct: 0.3,
      gross_margins: 0.2,
      market_size: 0.1
    };
    return coefficients[feature] || 0.1;
  }

  // Calculate confidence interval
  calculateConfidenceInterval(prediction, model) {
    const baseConfidence = model.accuracy || 0.8;
    const predictionUncertainty = Math.abs(prediction.score - 50) / 50; // How far from neutral
    
    return {
      level: Math.min(0.95, baseConfidence + predictionUncertainty * 0.1),
      lower: Math.max(0, prediction.score - 15),
      upper: Math.min(100, prediction.score + 15)
    };
  }

  // Generate prediction explanation
  generatePredictionExplanation(features, prediction, model) {
    const explanations = [];
    
    // Top contributing features
    const featureContributions = this.calculateFeatureContributions(features, model);
    const topFeatures = featureContributions
      .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
      .slice(0, 5);

    topFeatures.forEach(feature => {
      if (feature.contribution > 0) {
        explanations.push({
          type: 'positive',
          factor: feature.name,
          impact: feature.contribution,
          description: `${feature.name} positively impacts the score by ${Math.round(feature.contribution)} points`
        });
      } else {
        explanations.push({
          type: 'negative',
          factor: feature.name,
          impact: Math.abs(feature.contribution),
          description: `${feature.name} negatively impacts the score by ${Math.round(Math.abs(feature.contribution))} points`
        });
      }
    });

    return explanations;
  }

  // Calculate feature contributions (SHAP-like)
  calculateFeatureContributions(features, model) {
    const contributions = [];
    
    Object.entries(features).forEach(([feature, value]) => {
      const weight = this.getFeatureWeight(feature);
      const normalizedValue = this.normalizeFeatureValue(feature, value);
      const contribution = normalizedValue * weight * 10; // Scale for interpretability
      
      contributions.push({
        name: feature,
        value: value,
        contribution: contribution
      });
    });
    
    return contributions;
  }

  // Identify risk factors for deal success
  identifyRiskFactors(features, prediction) {
    const risks = [];
    
    if (features.competitor_count > 5) {
      risks.push({
        factor: 'High Competition',
        severity: 'high',
        description: 'Multiple competitors in the process may reduce success probability',
        impact: -0.15
      });
    }
    
    if (features.valuation_multiple > 15) {
      risks.push({
        factor: 'High Valuation',
        severity: 'medium',
        description: 'Above-market valuation may create execution risk',
        impact: -0.10
      });
    }
    
    if (features.time_in_pipeline > 180) {
      risks.push({
        factor: 'Extended Timeline',
        severity: 'medium',
        description: 'Deal has been in pipeline longer than average',
        impact: -0.08
      });
    }
    
    return risks;
  }

  // Generate success recommendations
  generateSuccessRecommendations(features, prediction) {
    const recommendations = [];
    
    if (features.engagement_level < 0.7) {
      recommendations.push({
        action: 'Increase Engagement',
        priority: 'high',
        description: 'Schedule additional management meetings and site visits',
        expectedImpact: '+12% success probability'
      });
    }
    
    if (features.reference_calls_score < 0.8) {
      recommendations.push({
        action: 'Complete Reference Calls',
        priority: 'medium',
        description: 'Conduct comprehensive customer and partner reference calls',
        expectedImpact: '+8% success probability'
      });
    }
    
    return recommendations;
  }

  // Identify market trend drivers
  identifyTrendDrivers(features, trends) {
    const drivers = [];
    
    if (features.sector_performance > 0.1) {
      drivers.push({
        driver: 'Strong Sector Performance',
        impact: 'positive',
        strength: features.sector_performance
      });
    }
    
    if (features.technology_disruption > 0.5) {
      drivers.push({
        driver: 'Technology Disruption',
        impact: 'transformative',
        strength: features.technology_disruption
      });
    }
    
    return drivers;
  }

  // Fallback rule-based lead scoring
  fallbackLeadScoring(prospectData) {
    let score = 50;
    
    const revenue = prospectData.company_details?.revenue || 0;
    const growth = prospectData.company_details?.growth_rate || 0;
    const employees = prospectData.company_details?.employees || 0;
    
    if (revenue > 50000000) score += 15;
    if (growth > 0.3) score += 15;
    if (employees > 100) score += 10;
    
    return {
      score: Math.min(100, score),
      confidence: { level: 0.6, lower: score - 10, upper: score + 10 },
      explanations: [
        { type: 'info', factor: 'Fallback Scoring', description: 'Using rule-based scoring due to ML model unavailability' }
      ],
      modelVersion: 'fallback_v1.0',
      predictedAt: new Date()
    };
  }

  // Update model performance metrics
  updateModelMetrics(modelId, inferenceTime) {
    const model = this.models.get(modelId);
    const performance = this.modelPerformance.get(modelId);
    
    if (model && performance) {
      model.predictions++;
      model.totalInferenceTime += inferenceTime;
      
      performance.predictions++;
      performance.averageInferenceTime = model.totalInferenceTime / model.predictions;
    }
  }

  // Calculate feature importance
  calculateFeatureImportance(features) {
    const importance = {};
    
    features.forEach((feature, index) => {
      // Simulate feature importance (in production, would come from trained model)
      importance[feature] = Math.random() * 0.5 + 0.1; // Between 0.1 and 0.6
    });
    
    // Normalize to sum to 1
    const total = Object.values(importance).reduce((sum, val) => sum + val, 0);
    Object.keys(importance).forEach(feature => {
      importance[feature] = importance[feature] / total;
    });
    
    return importance;
  }

  // Get model performance metrics
  getModelPerformance(modelId) {
    const model = this.models.get(modelId);
    const performance = this.modelPerformance.get(modelId);
    
    if (!model || !performance) {
      return null;
    }
    
    return {
      modelId: model.id,
      name: model.name,
      version: model.version,
      accuracy: model.accuracy,
      predictions: performance.predictions,
      averageInferenceTime: Math.round(performance.averageInferenceTime),
      featureImportance: performance.featureImportance,
      lastTrained: model.lastTrained,
      status: model.status
    };
  }

  // Get all model performances
  getAllModelPerformances() {
    const performances = [];
    
    for (const modelId of this.models.keys()) {
      const performance = this.getModelPerformance(modelId);
      if (performance) {
        performances.push(performance);
      }
    }
    
    return performances;
  }

  // Retrain model (mock implementation)
  async retrainModel(modelId, trainingData, userId) {
    const model = this.models.get(modelId);
    if (!model) {
      throw new Error(`Model not found: ${modelId}`);
    }

    console.log(`Starting retraining for model: ${model.name}`);
    
    // Mock training process
    await new Promise(resolve => setTimeout(resolve, 5000)); // Simulate 5 second training
    
    // Update model metrics
    model.lastTrained = new Date();
    model.version = this.incrementVersion(model.version);
    model.accuracy = Math.min(0.95, model.accuracy + Math.random() * 0.05); // Slight improvement
    
    console.log(`Completed retraining for model: ${model.name}, new version: ${model.version}`);
    
    return {
      modelId: model.id,
      version: model.version,
      accuracy: model.accuracy,
      trainingCompleted: model.lastTrained
    };
  }

  // Increment model version
  incrementVersion(currentVersion) {
    const parts = currentVersion.split('.');
    const patch = parseInt(parts[parts.length - 1]) + 1;
    parts[parts.length - 1] = patch.toString();
    return parts.join('.');
  }
}

// Feature Engineering Helper Class
class FeatureEngineering {
  // Extract features for lead scoring
  extractLeadScoringFeatures(prospectData) {
    const features = {};
    
    // Company metrics
    const details = prospectData.company_details || {};
    features.company_revenue = details.revenue || 0;
    features.growth_rate = details.growth_rate || 0;
    features.employee_count = details.employees || 0;
    features.gross_margins = details.gross_margins || 0;
    
    // Market position
    features.market_position = this.encodeMarketPosition(details.market_position);
    
    // Sector performance (would come from external data)
    features.sector_performance = this.getSectorPerformance(prospectData.sector);
    
    // Geographic score
    features.geography_score = this.getGeographyScore(details.headquarters);
    
    // ESG score (placeholder)
    features.esg_score = Math.random() * 100;
    
    // Calculated metrics
    features.capital_efficiency = this.calculateCapitalEfficiency(details);
    features.competitive_moat = this.assessCompetitiveMoat(prospectData);
    
    return features;
  }

  // Extract features for deal success prediction
  extractDealSuccessFeatures(dealData) {
    const features = {};
    
    // Deal characteristics
    features.lead_score = dealData.lead_score || 50;
    features.engagement_level = this.quantifyEngagement(dealData.engagement_level);
    features.time_in_pipeline = dealData.days_in_pipeline || 0;
    features.deal_size = dealData.estimated_value || 0;
    
    // Competition and market
    features.competitor_count = dealData.competitor_count || 0;
    features.market_timing = this.assessMarketTiming(dealData.sector);
    features.valuation_multiple = dealData.valuation_multiple || 10;
    
    // Due diligence
    features.due_diligence_score = dealData.dd_score || 0;
    features.reference_calls_score = dealData.reference_score || 0;
    features.management_alignment = dealData.management_score || 0;
    
    return features;
  }

  // Extract features for market analysis
  extractMarketFeatures(marketData) {
    const features = {};
    
    // Market performance
    features.sector_performance = marketData.sector_performance || 0;
    features.market_volatility = marketData.volatility || 0;
    features.valuation_multiples = marketData.avg_multiples || 10;
    
    // Economic indicators
    features.interest_rates = marketData.interest_rates || 0.05;
    features.gdp_growth = marketData.gdp_growth || 0.02;
    features.private_equity_dry_powder = marketData.dry_powder || 1000000000;
    
    // Activity metrics
    features.exit_activity = marketData.exits_count || 0;
    features.fundraising_activity = marketData.fundraising_volume || 0;
    features.regulatory_changes = marketData.regulatory_impact || 0;
    
    return features;
  }

  // Extract features for valuation
  extractValuationFeatures(companyData) {
    const features = {};
    
    // Financial metrics
    features.revenue = companyData.revenue || 0;
    features.ebitda = companyData.ebitda || 0;
    features.growth_rate = companyData.growth_rate || 0;
    features.recurring_revenue_pct = companyData.recurring_revenue || 0;
    features.gross_margins = companyData.gross_margins || 0;
    
    // Market metrics
    features.market_size = companyData.market_size || 1000000000;
    features.market_share = companyData.market_share || 0.01;
    features.competitive_position = this.encodeCompetitivePosition(companyData.competitive_position);
    
    // Sector multiples (would come from market data)
    features.sector_multiples = this.getSectorMultiples(companyData.sector);
    
    return features;
  }

  // Helper methods for feature encoding
  encodeMarketPosition(position) {
    const encoding = {
      'leader': 1.0,
      'challenger': 0.8,
      'follower': 0.6,
      'niche': 0.7
    };
    return encoding[position?.toLowerCase()] || 0.5;
  }

  quantifyEngagement(level) {
    const levels = {
      'high': 0.9,
      'medium': 0.6,
      'low': 0.3
    };
    return levels[level?.toLowerCase()] || 0.5;
  }

  getSectorPerformance(sector) {
    // Mock sector performance data
    const performance = {
      'Technology': 0.15,
      'Healthcare': 0.12,
      'Financial Services': 0.08,
      'Energy': -0.05,
      'Manufacturing': 0.06
    };
    return performance[sector] || 0.05;
  }

  getGeographyScore(location) {
    // Simple geography scoring
    if (!location) return 0.5;
    
    if (location.includes('Silicon Valley') || location.includes('San Francisco')) return 1.0;
    if (location.includes('New York') || location.includes('Boston')) return 0.9;
    if (location.includes('Austin') || location.includes('Seattle')) return 0.8;
    return 0.6;
  }

  calculateCapitalEfficiency(details) {
    if (!details.revenue || !details.capital_invested) return 0.5;
    return Math.min(2.0, details.revenue / details.capital_invested);
  }

  assessCompetitiveMoat(prospectData) {
    // Simple competitive moat assessment
    let moat = 0.5;
    
    if (prospectData.patents && prospectData.patents > 10) moat += 0.2;
    if (prospectData.brand_strength === 'strong') moat += 0.15;
    if (prospectData.network_effects) moat += 0.1;
    if (prospectData.switching_costs === 'high') moat += 0.1;
    
    return Math.min(1.0, moat);
  }

  assessMarketTiming(sector) {
    // Mock market timing assessment
    const timing = {
      'Technology': 0.8,
      'Healthcare': 0.7,
      'Clean Energy': 0.9,
      'Traditional Retail': 0.3
    };
    return timing[sector] || 0.5;
  }

  encodeCompetitivePosition(position) {
    const encoding = {
      'dominant': 1.0,
      'strong': 0.8,
      'competitive': 0.6,
      'weak': 0.3
    };
    return encoding[position?.toLowerCase()] || 0.5;
  }

  getSectorMultiples(sector) {
    // Mock sector multiples
    const multiples = {
      'Technology': 12.5,
      'Healthcare': 10.2,
      'Financial Services': 8.5,
      'Manufacturing': 7.8,
      'Energy': 6.5
    };
    return multiples[sector] || 9.0;
  }
}

// Create singleton instance
export const mlAnalyticsEngine = new MLAnalyticsEngine();
export default mlAnalyticsEngine;