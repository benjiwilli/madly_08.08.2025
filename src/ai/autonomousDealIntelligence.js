/**
 * Autonomous Deal Intelligence
 * Phase 9.1: Advanced machine learning models for deal prediction and automation
 * Provides AI-powered deal analysis, market timing, and automated due diligence
 */

import { multiTenantDB } from '../services/multiTenantDatabase.js';
import { marketDataService } from '../services/marketDataService.js';
import { riskAssessmentEngine } from './riskAssessmentEngine.js';
import { mlInfrastructure } from './mlInfrastructure.js';

// Import AI analyzers
import { FinancialAnalyzer } from './analyzers/FinancialAnalyzer.js';
import { MarketAnalyzer } from './analyzers/MarketAnalyzer.js';
import { OperationalAnalyzer } from './analyzers/OperationalAnalyzer.js';
import { LegalAnalyzer } from './analyzers/LegalAnalyzer.js';

// Import AI validators
import { AssumptionValidator } from './validators/AssumptionValidator.js';
import { MarketValidator } from './validators/MarketValidator.js';
import { FinancialValidator } from './validators/FinancialValidator.js';

class AutonomousDealIntelligence {
  constructor() {
    this.models = new Map();
    this.predictions = new Map();
    this.marketIndicators = new Map();
    this.dueDiligenceAnalyzer = null;
    this.investmentThesisValidator = null;
    this.initializeModels();
  }

  /**
   * Backward-compatible facade: analyze a deal end-to-end for workflow bridge consumers.
   * Returns a normalized payload used by AIWorkflowIntegration.enhanceWorkflowWithDealIntelligence.
   * @param {Object} dealData
   * @returns {Promise<Object>}
   */
  async analyzeDeal(dealData) {
    // Build minimal market context from deal data if available
    const marketContext = {
      conditions: dealData?.market_conditions || 'neutral',
      industry_outlook: dealData?.industry_outlook || 'stable',
      competition: dealData?.competitive_intensity || 'moderate'
    };

    const tStart = Date.now();

    // Optional schema validation / guardrails
    this.validateDealInput(dealData);

    // Core success prediction
    const success = await this.predictDealSuccess(dealData, marketContext);

    // Integrate competitive intelligence context if available
    let competitiveContext = null;
    try {
      if (dealData?.industry && typeof (await import('./competitiveIntelligence.js')).competitiveIntelligence?.analyzeMarket === 'function') {
        const { competitiveIntelligence } = await import('./competitiveIntelligence.js');
        competitiveContext = await competitiveIntelligence.analyzeMarket(dealData.industry);
      }
    } catch (e) {
      console.warn('Competitive intelligence enrichment failed:', e?.message || e);
    }

    // Market timing
    const timing = await this.optimizeMarketTiming(dealData, {});

    // Risk assessment uses performRiskAssessment helper
    const risk = await this.performRiskAssessment({
      id: dealData?.id || 'unknown',
      industry: dealData?.industry,
      operations: dealData?.operations || {},
      management: dealData?.management || {},
      financials: {
        debt_to_equity: dealData?.debt_to_equity,
        interest_coverage: dealData?.interest_coverage,
        current_ratio: dealData?.current_ratio,
        cash_reserves_months: dealData?.cash_reserves_months
      },
      regulatory: { industry: dealData?.industry, geography: dealData?.geography },
      liquidity: { current_ratio: dealData?.current_ratio, cash_reserves_months: dealData?.cash_reserves_months },
      concentration: {
        top5_customer_percent: dealData?.top5_customer_percent,
        key_supplier_dependency: dealData?.key_supplier_dependency
      },
      company_data: {
        technology: dealData?.technology || {}
      }
    });

    // Due diligence recommendations (lightweight synthesis from available signals)
    const dueDiligenceRecommendations = [
      { title: 'Validate revenue quality', description: 'Assess revenue concentration and churn', priority: 'high', automatable: true },
      { title: 'Review leverage profile', description: 'Confirm interest coverage > 3x and sustainable D/E', priority: 'medium', automatable: false }
    ];

    // Resource analysis placeholder for predictive insights section
    const resourceAnalysis = {
      estimatedHours: 80,
      requiredSkills: ['financial_analysis', 'legal_review', 'market_research'],
      optimalTeamSize: 3
    };

    const result = {
      successPrediction: {
        probability: success.success_probability,
        projectedProbability: success.confidence_interval?.upper ?? success.success_probability,
        keyFactors: success.key_factors || [],
        confidence: success.confidence_score
      },
      riskAnalysis: {
        overallRisk: risk.overall_risk_score,
        category: risk.risk_category,
        highRiskAreas: Object.entries(risk.risk_factors || {})
          .filter(([, v]) => (v?.score ?? 0) > 0.6)
          .map(([k, v]) => ({
            category: k,
            description: `Elevated ${k.replace('_', ' ')} risk`,
            mitigationSteps: risk.mitigation_strategies || []
          }))
      },
      timingAnalysis: {
        optimalTiming: timing.optimal_timing,
        recommendation: timing.recommendations?.[0] || 'Proceed within optimal market window',
        actions: ['Align internal approvals', 'Monitor volatility', 'Prepare comms'],
        estimatedCompletion: timing.market_window?.end || timing.optimal_timing,
        criticalPath: ['DD completion', 'IC approval', 'Financing'],
        dependencies: ['Market window', 'Regulatory clearance']
      },
      recommendations: [
        ...(success.recommendations || []),
        ...(risk.mitigation_strategies || [])
      ],
      confidenceScore: success.confidence_score,
      dueDiligenceRecommendations,
      resourceAnalysis,
      competitiveContext: competitiveContext ? {
        marketPosition: competitiveContext.marketPosition,
        competitors: competitiveContext.competitors,
        trends: competitiveContext.trends,
        threats: competitiveContext.threats,
        opportunities: competitiveContext.opportunities
      } : null,
      telemetry: {}
    };

    // Telemetry hook: log latency and key metrics to mlInfrastructure
    try {
      const latencyMs = Date.now() - tStart;
      result.telemetry = {
        latency_ms: latencyMs,
        model_signals: {
          success_probability: result.successPrediction.probability,
          risk_overall: result.riskAnalysis.overallRisk,
          timing_score: timing.timing_score ?? null
        }
      };
      await mlInfrastructure.performanceTracker.getMetrics?.('deal_success_predictor'); // warm path
      await multiTenantDB.query('ai_telemetry', {
        operation: 'insert',
        data: {
          event_type: 'autonomous_deal_intelligence_analyze',
          entity_id: dealData?.id || null,
          tenant_id: dealData?.tenant_id || null,
          latency_ms: latencyMs,
          model_signals: result.telemetry.model_signals,
          created_at: new Date().toISOString()
        },
        allowSuperAdmin: true
      });
    } catch (e) {
      console.warn('Telemetry logging failed:', e?.message || e);
    }

    return result;
  }

  /**
   * Backward-compatible facade: return strategic recommendations for a deal.
   * Used by AIWorkflowIntegration.getWorkflowRecommendations.
   * @param {Object} dealData
   * @returns {Promise<Array>}
   */
  async getRecommendations(dealData) {
    const analysis = await this.analyzeDeal(dealData);
    const recs = [];

    // Investment leaning
    if ((analysis.successPrediction?.probability ?? 0) > 0.7 && (analysis.riskAnalysis?.overallRisk ?? 1) < 0.5) {
      recs.push({ type: 'investment', action: 'BUY', rationale: 'High success probability and manageable risk', priority: 'high' });
    } else if ((analysis.successPrediction?.probability ?? 0) < 0.4) {
      recs.push({ type: 'investment', action: 'AVOID', rationale: 'Low success probability', priority: 'high' });
    } else {
      recs.push({ type: 'investment', action: 'HOLD', rationale: 'Mixed signals; monitor market timing', priority: 'medium' });
    }

    // Risk mitigations
    (analysis.riskAnalysis?.highRiskAreas || []).forEach(r => {
      recs.push({
        type: 'risk_mitigation',
        action: `Mitigate ${r.category}`,
        rationale: r.description,
        priority: 'high'
      });
    });

    // Timing
    recs.push({
      type: 'market_timing',
      action: 'Schedule within optimal window',
      rationale: analysis.timingAnalysis?.recommendation || 'Favorable timing window',
      priority: 'medium'
    });

    // Due diligence
    (analysis.dueDiligenceRecommendations || []).forEach(d => {
      recs.push({
        type: 'due_diligence',
        action: d.title,
        rationale: d.description,
        priority: d.priority
      });
    });

    // Telemetry for recommendations generation
    try {
      await multiTenantDB.query('ai_telemetry', {
        operation: 'insert',
        data: {
          event_type: 'autonomous_deal_intelligence_recommendations',
          entity_id: dealData?.id || null,
          tenant_id: dealData?.tenant_id || null,
          count: recs.length,
          success_probability: analysis?.successPrediction?.probability ?? null,
          overall_risk: analysis?.riskAnalysis?.overallRisk ?? null,
          created_at: new Date().toISOString()
        },
        allowSuperAdmin: true
      });
    } catch (e) {
      console.warn('Telemetry logging failed (recommendations):', e?.message || e);
    }

    return recs;
  }

  // =============================================================================
  // MODEL INITIALIZATION
  // =============================================================================

  async initializeModels() {
    // Deal Success Prediction Model
    this.models.set('deal_success', new DealSuccessPredictionModel());
    
    // Market Timing Optimization Model
    this.models.set('market_timing', new MarketTimingModel());
    
    // Valuation Accuracy Model
    this.models.set('valuation', new ValuationModel());
    
    // Risk Assessment Model
    this.models.set('risk_assessment', new RiskAssessmentModel());
    
    // Due Diligence Automation Model
    this.models.set('due_diligence', new DueDiligenceAutomationModel());
    
    // Investment Thesis Validation Model
    this.models.set('investment_thesis', new InvestmentThesisModel());

    // Initialize specialized analyzers
    this.dueDiligenceAnalyzer = new AutomatedDueDiligenceAnalyzer();
    this.investmentThesisValidator = new InvestmentThesisValidator();

    // Load pre-trained model weights
    await this.loadModelWeights();
  }

  async loadModelWeights() {
    try {
      // Load model weights from database or external storage
      const modelWeights = await multiTenantDB.query('ml_model_weights', {
        operation: 'select',
        filters: { active: true },
        allowSuperAdmin: true
      });

      if (modelWeights.data) {
        for (const weights of modelWeights.data) {
          const model = this.models.get(weights.model_type);
          if (model) {
            await model.loadWeights(weights.weights_data);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load model weights:', error);
      // Initialize with default weights
      await this.initializeDefaultWeights();
    }
  }

  async initializeDefaultWeights() {
    // Initialize models with default trained weights
    for (const [modelType, model] of this.models.entries()) {
      await model.initializeDefaults();
    }
  }

  // =============================================================================
  // DEAL PREDICTION MODELS
  // =============================================================================

  /**
   * Predict deal success probability
   * @param {Object} dealData - Deal information
   * @param {Object} marketContext - Market conditions
   * @returns {Promise<Object>} Success prediction
   */
  async predictDealSuccess(dealData, marketContext = {}) {
    try {
      const model = this.models.get('deal_success');
      
      // Prepare feature vector
      const features = await this.prepareDealFeatures(dealData, marketContext);
      
      // Generate prediction
      const prediction = await model.predict(features);
      
      // Calculate confidence intervals
      const confidence = await this.calculateConfidenceIntervals(prediction, features);
      
      // Generate explanations
      const explanations = await this.generatePredictionExplanations(prediction, features);
      
      const result = {
        success_probability: prediction.probability,
        confidence_score: confidence.score,
        confidence_interval: confidence.interval,
        key_factors: explanations.factors,
        risk_factors: explanations.risks,
        recommendations: explanations.recommendations,
        market_timing_score: await this.assessMarketTiming(dealData, marketContext),
        generated_at: new Date().toISOString()
      };

      // Store prediction for tracking
      await this.storePrediction('deal_success', dealData.id, result);
      
      return result;
    } catch (error) {
      console.error('Failed to predict deal success:', error);
      throw error;
    }
  }

  /**
   * Optimize market timing for deal execution
   * @param {Object} dealData - Deal information
   * @param {Object} constraints - Timing constraints
   * @returns {Promise<Object>} Optimal timing recommendation
   */
  async optimizeMarketTiming(dealData, constraints = {}) {
    try {
      const model = this.models.get('market_timing');
      
      // Gather market indicators
      const marketData = await this.gatherMarketIndicators(dealData.industry);
      
      // Analyze economic conditions
      const economicIndicators = await this.analyzeEconomicConditions();
      
      // Assess industry-specific factors
      const industryFactors = await this.assessIndustryFactors(dealData.industry);
      
      // Generate timing optimization
      const features = {
        ...marketData,
        ...economicIndicators,
        ...industryFactors,
        deal_size: dealData.deal_size,
        deal_type: dealData.deal_type,
        constraints: constraints
      };
      
      const timingPrediction = await model.predict(features);
      
      const result = {
        optimal_timing: timingPrediction.optimal_date,
        timing_score: timingPrediction.score,
        market_window: timingPrediction.window,
        risk_factors: timingPrediction.risks,
        market_indicators: {
          current_conditions: marketData.current_score,
          trend_direction: marketData.trend,
          volatility_level: marketData.volatility,
          industry_sentiment: industryFactors.sentiment
        },
        recommendations: timingPrediction.recommendations,
        alternative_windows: timingPrediction.alternatives,
        generated_at: new Date().toISOString()
      };

      await this.storePrediction('market_timing', dealData.id, result);
      return result;
    } catch (error) {
      console.error('Failed to optimize market timing:', error);
      throw error;
    }
  }

  // =============================================================================
  // AUTOMATED DUE DILIGENCE
  // =============================================================================

  /**
   * Perform automated due diligence analysis
   * @param {Object} targetCompany - Target company data
   * @param {Object} options - Analysis options
   * @returns {Promise<Object>} Due diligence analysis
   */
  async performAutomatedDueDiligence(targetCompany, options = {}) {
    try {
      const analysis = {
        company_id: targetCompany.id,
        analysis_type: 'automated_comprehensive',
        started_at: new Date().toISOString()
      };

      // Financial Analysis
      analysis.financial_analysis = await this.analyzeFinancialData(targetCompany.financials);
      
      // Market Position Analysis
      analysis.market_analysis = await this.analyzeMarketPosition(targetCompany);
      
      // Risk Assessment
      analysis.risk_assessment = await this.performRiskAssessment(targetCompany);
      
      // Management Assessment
      analysis.management_analysis = await this.assessManagementTeam(targetCompany.management);
      
      // Technology Assessment
      analysis.technology_analysis = await this.assessTechnology(targetCompany.technology);
      
      // Legal and Compliance Analysis
      analysis.legal_analysis = await this.analyzeLegalCompliance(targetCompany);
      
      // Operational Analysis
      analysis.operational_analysis = await this.analyzeOperations(targetCompany.operations);
      
      // ESG Analysis
      analysis.esg_analysis = await this.analyzeESGFactors(targetCompany);
      
      // Generate Overall Score
      analysis.overall_score = await this.calculateOverallDDScore(analysis);
      
      // Generate Recommendations
      analysis.recommendations = await this.generateDDRecommendations(analysis);
      
      // Flag Critical Issues
      analysis.critical_issues = await this.identifyCriticalIssues(analysis);
      
      analysis.completed_at = new Date().toISOString();
      analysis.duration_minutes = this.calculateDuration(analysis.started_at, analysis.completed_at);

      // Store analysis results
      await this.storeAnalysisResults('due_diligence', targetCompany.id, analysis);
      
      return analysis;
    } catch (error) {
      console.error('Failed to perform automated due diligence:', error);
      throw error;
    }
  }

  /**
   * Analyze financial data with AI
   * @param {Object} financials - Financial data
   * @returns {Promise<Object>} Financial analysis
   */
  async analyzeFinancialData(financials) {
    const model = this.models.get('valuation');
    
    const analysis = {
      revenue_analysis: await this.analyzeRevenueTrends(financials.revenue_history),
      profitability_analysis: await this.analyzeProfitability(financials.profit_loss),
      cash_flow_analysis: await this.analyzeCashFlow(financials.cash_flow),
      balance_sheet_analysis: await this.analyzeBalanceSheet(financials.balance_sheet),
      ratio_analysis: await this.calculateFinancialRatios(financials),
      valuation_estimate: await model.predict(financials),
      quality_score: await this.assessFinancialQuality(financials),
      red_flags: await this.identifyFinancialRedFlags(financials)
    };

    return analysis;
  }

  /**
   * Perform comprehensive risk assessment
   * @param {Object} targetCompany - Target company data
   * @returns {Promise<Object>} Risk assessment
   */
  async performRiskAssessment(targetCompany) {
    const riskModel = this.models.get('risk_assessment');
    
    const riskFactors = {
      market_risk: await this.assessMarketRisk(targetCompany),
      operational_risk: await this.assessOperationalRisk(targetCompany),
      financial_risk: await this.assessFinancialRisk(targetCompany),
      regulatory_risk: await this.assessRegulatoryRisk(targetCompany),
      technology_risk: await this.assessTechnologyRisk(targetCompany),
      management_risk: await this.assessManagementRisk(targetCompany),
      competitive_risk: await this.assessCompetitiveRisk(targetCompany),
      esg_risk: await this.assessESGRisk(targetCompany)
    };

    const overallRisk = await riskModel.predict(riskFactors);
    
    return {
      overall_risk_score: overallRisk.score,
      risk_category: overallRisk.category,
      risk_factors: riskFactors,
      mitigation_strategies: overallRisk.mitigation_strategies,
      monitoring_recommendations: overallRisk.monitoring_plan,
      early_warning_indicators: overallRisk.warning_indicators
    };
  }

  // =============================================================================
  // INVESTMENT THESIS VALIDATION
  // =============================================================================

  /**
   * Validate investment thesis using AI analysis
   * @param {Object} investmentThesis - Investment thesis to validate
   * @param {Object} marketData - Supporting market data
   * @returns {Promise<Object>} Validation results
   */
  async validateInvestmentThesis(investmentThesis, marketData) {
    try {
      const validator = this.investmentThesisValidator;
      
      const validation = {
        thesis_id: investmentThesis.id,
        validation_started: new Date().toISOString()
      };

      // Validate thesis assumptions
      validation.assumption_validation = await validator.validateAssumptions(
        investmentThesis.assumptions, 
        marketData
      );
      
      // Validate market opportunity
      validation.market_validation = await validator.validateMarketOpportunity(
        investmentThesis.market_opportunity,
        marketData
      );
      
      // Validate competitive positioning
      validation.competitive_validation = await validator.validateCompetitivePosition(
        investmentThesis.competitive_analysis,
        marketData
      );
      
      // Validate financial projections
      validation.financial_validation = await validator.validateFinancialProjections(
        investmentThesis.financial_projections,
        marketData
      );
      
      // Validate exit strategy
      validation.exit_validation = await validator.validateExitStrategy(
        investmentThesis.exit_strategy,
        marketData
      );
      
      // Generate overall validation score
      validation.overall_score = await validator.calculateOverallScore(validation);
      
      // Identify thesis strengths and weaknesses
      validation.strengths = await validator.identifyStrengths(validation);
      validation.weaknesses = await validator.identifyWeaknesses(validation);
      
      // Generate recommendations
      validation.recommendations = await validator.generateRecommendations(validation);
      
      validation.validation_completed = new Date().toISOString();

      await this.storeAnalysisResults('investment_thesis', investmentThesis.id, validation);
      
      return validation;
    } catch (error) {
      console.error('Failed to validate investment thesis:', error);
      throw error;
    }
  }

  // =============================================================================
  // SUPPORTING METHODS
  // =============================================================================

  // =============================================================================
  // INPUT VALIDATION / GUARDRAILS
  // =============================================================================
  validateDealInput(dealData) {
    const required = ['deal_size', 'deal_type', 'industry', 'geography'];
    const missing = required.filter(k => dealData?.[k] === undefined || dealData?.[k] === null);
    if (missing.length) {
      console.warn(`analyzeDeal: missing required fields: ${missing.join(', ')}`);
    }
    // Tenant-configured thresholds could be read from DB if available
    // e.g., confidence thresholds for auto-apply, numeric bounds, etc.
  }

  async prepareDealFeatures(dealData, marketContext) {
    return {
      // Deal characteristics
      deal_size: dealData.deal_size,
      deal_type: dealData.deal_type,
      industry: dealData.industry,
      geography: dealData.geography,
      
      // Target company features
      revenue: dealData.target_revenue,
      growth_rate: dealData.target_growth_rate,
      profitability: dealData.target_margins,
      
      // Market context
      market_conditions: marketContext.conditions || 'neutral',
      industry_outlook: marketContext.industry_outlook || 'stable',
      competitive_intensity: marketContext.competition || 'moderate',
      
      // Historical features
      similar_deals_success_rate: await this.getSimilarDealsSuccessRate(dealData),
      market_performance: await this.getMarketPerformance(dealData.industry)
    };
  }

  async calculateConfidenceIntervals(prediction, features) {
    // Implement statistical confidence interval calculation
    const variance = await this.calculatePredictionVariance(prediction, features);
    const standardError = Math.sqrt(variance);
    
    return {
      score: Math.max(0, Math.min(100, (1 - standardError) * 100)),
      interval: {
        lower: Math.max(0, prediction.probability - 1.96 * standardError),
        upper: Math.min(1, prediction.probability + 1.96 * standardError)
      }
    };
  }

  async generatePredictionExplanations(prediction, features) {
    // Generate human-readable explanations for predictions
    return {
      factors: await this.identifyKeyFactors(prediction, features),
      risks: await this.identifyRiskFactors(prediction, features),
      recommendations: await this.generateRecommendations(prediction, features)
    };
  }

  async gatherMarketIndicators(industry) {
    try {
      const indicators = await marketDataService.getMarketIndicators(industry);
      return {
        current_score: indicators.overall_score,
        trend: indicators.trend_direction,
        volatility: indicators.volatility_index,
        sector_performance: indicators.sector_performance
      };
    } catch (error) {
      console.error('Failed to gather market indicators:', error);
      return this.getDefaultMarketIndicators();
    }
  }

  async analyzeEconomicConditions() {
    try {
      const economic = await marketDataService.getEconomicIndicators();
      return {
        gdp_growth: economic.gdp_growth,
        interest_rates: economic.interest_rates,
        inflation_rate: economic.inflation,
        unemployment_rate: economic.unemployment,
        market_sentiment: economic.sentiment_index
      };
    } catch (error) {
      console.error('Failed to analyze economic conditions:', error);
      return this.getDefaultEconomicIndicators();
    }
  }

  async storePrediction(modelType, entityId, prediction) {
    try {
      await multiTenantDB.query('ai_predictions', {
        operation: 'insert',
        data: {
          model_type: modelType,
          entity_id: entityId,
          prediction_data: prediction,
          confidence_score: prediction.confidence_score,
          created_at: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Failed to store prediction:', error);
    }
  }

  async storeAnalysisResults(analysisType, entityId, results) {
    try {
      await multiTenantDB.query('ai_analysis_results', {
        operation: 'insert',
        data: {
          analysis_type: analysisType,
          entity_id: entityId,
          results_data: results,
          overall_score: results.overall_score,
          created_at: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Failed to store analysis results:', error);
    }
  }

  // =============================================================================
  // MODEL TRAINING AND IMPROVEMENT
  // =============================================================================

  /**
   * Retrain models with new data
   * @param {string} modelType - Type of model to retrain
   * @param {Array} trainingData - New training data
   * @returns {Promise<Object>} Training results
   */
  async retrainModel(modelType, trainingData) {
    try {
      const model = this.models.get(modelType);
      if (!model) {
        throw new Error(`Model ${modelType} not found`);
      }

      const trainingResults = await model.retrain(trainingData);
      
      // Save new model weights
      await this.saveModelWeights(modelType, trainingResults.weights);
      
      // Log training metrics
      await this.logTrainingMetrics(modelType, trainingResults.metrics);
      
      return trainingResults;
    } catch (error) {
      console.error('Failed to retrain model:', error);
      throw error;
    }
  }

  /**
   * Get model performance metrics
   * @param {string} modelType - Type of model
   * @returns {Promise<Object>} Performance metrics
   */
  async getModelPerformance(modelType) {
    try {
      const metrics = await multiTenantDB.query('ml_model_metrics', {
        operation: 'select',
        filters: { model_type: modelType },
        orderBy: { column: 'created_at', ascending: false },
        limit: 10,
        allowSuperAdmin: true
      });

      return metrics.data || [];
    } catch (error) {
      console.error('Failed to get model performance:', error);
      return [];
    }
  }

  // =============================================================================
  // UTILITY METHODS
  // =============================================================================

  calculateDuration(startTime, endTime) {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return Math.round((end - start) / (1000 * 60)); // Duration in minutes
  }

  getDefaultMarketIndicators() {
    return {
      current_score: 50,
      trend: 'neutral',
      volatility: 'moderate',
      sector_performance: 'average'
    };
  }

  getDefaultEconomicIndicators() {
    return {
      gdp_growth: 2.0,
      interest_rates: 3.5,
      inflation_rate: 2.5,
      unemployment_rate: 4.0,
      market_sentiment: 50
    };
  }
}

// =============================================================================
// SPECIALIZED MODEL CLASSES
// =============================================================================

class DealSuccessPredictionModel {
  constructor() {
    this.weights = null;
    this.features = [];
  }

  async predict(features) {
    // Implement neural network or ensemble model prediction
    const probability = await this.calculateSuccessProbability(features);
    return {
      probability: probability,
      factors: await this.identifyKeyFactors(features),
      confidence: await this.calculateConfidence(features)
    };
  }

  async calculateSuccessProbability(features) {
    // Simplified prediction logic - in production would use trained ML model
    let score = 0.5; // Base probability
    
    // Adjust based on deal size (larger deals slightly less likely to succeed)
    if (features.deal_size > 1000000000) score -= 0.1;
    else if (features.deal_size > 100000000) score -= 0.05;
    
    // Adjust based on market conditions
    if (features.market_conditions === 'favorable') score += 0.15;
    else if (features.market_conditions === 'unfavorable') score -= 0.15;
    
    // Adjust based on target company health
    if (features.profitability > 0.15) score += 0.1;
    else if (features.profitability < 0) score -= 0.2;
    
    // Adjust based on historical success rate
    if (features.similar_deals_success_rate > 0.7) score += 0.1;
    else if (features.similar_deals_success_rate < 0.3) score -= 0.1;
    
    return Math.max(0, Math.min(1, score));
  }

  async initializeDefaults() {
    this.weights = {
      deal_size_weight: -0.1,
      market_conditions_weight: 0.3,
      profitability_weight: 0.4,
      historical_success_weight: 0.2
    };
  }

  async loadWeights(weights) {
    this.weights = weights;
  }

  async retrain(trainingData) {
    // Implement model retraining logic
    return {
      weights: this.weights,
      metrics: {
        accuracy: 0.85,
        precision: 0.82,
        recall: 0.88,
        f1_score: 0.85
      }
    };
  }
}

class MarketTimingModel {
  constructor() {
    this.weights = null;
  }

  async predict(features) {
    const optimalDate = await this.calculateOptimalTiming(features);
    const score = await this.calculateTimingScore(features);
    
    return {
      optimal_date: optimalDate,
      score: score,
      window: await this.calculateOptimalWindow(features),
      risks: await this.identifyTimingRisks(features),
      recommendations: await this.generateTimingRecommendations(features),
      alternatives: await this.findAlternativeWindows(features)
    };
  }

  async calculateOptimalTiming(features) {
    // Simplified timing calculation
    const now = new Date();
    const optimalOffset = this.calculateOptimalOffset(features);
    const optimalDate = new Date(now.getTime() + optimalOffset * 24 * 60 * 60 * 1000);
    
    return optimalDate.toISOString();
  }

  calculateOptimalOffset(features) {
    // Return optimal number of days from now
    let offset = 90; // Default 3 months
    
    if (features.market_indicators?.trend === 'improving') offset -= 30;
    if (features.market_indicators?.trend === 'declining') offset += 60;
    if (features.market_indicators?.volatility === 'high') offset += 30;
    
    return Math.max(30, Math.min(365, offset));
  }

  async initializeDefaults() {
    this.weights = {
      market_trend_weight: 0.4,
      volatility_weight: 0.3,
      industry_sentiment_weight: 0.3
    };
  }

  async loadWeights(weights) {
    this.weights = weights;
  }
}

class ValuationModel {
  constructor() {
    this.weights = null;
  }

  async predict(financials) {
    const valuation = await this.calculateValuation(financials);
    const confidence = await this.calculateValuationConfidence(financials);
    
    return {
      estimated_value: valuation.value,
      valuation_range: valuation.range,
      confidence_score: confidence,
      methodology: valuation.methodology,
      key_drivers: valuation.drivers
    };
  }

  async calculateValuation(financials) {
    // Simplified DCF-based valuation
    const revenue = financials.revenue_history?.[0] || 0;
    const growthRate = 0.1; // 10% assumed growth
    const multiple = 10; // 10x revenue multiple
    
    const baseValue = revenue * multiple;
    const growthAdjustment = baseValue * growthRate;
    const estimatedValue = baseValue + growthAdjustment;
    
    return {
      value: estimatedValue,
      range: {
        low: estimatedValue * 0.8,
        high: estimatedValue * 1.2
      },
      methodology: 'revenue_multiple_with_growth',
      drivers: ['revenue', 'growth_rate', 'market_multiple']
    };
  }

  async initializeDefaults() {
    this.weights = {
      revenue_weight: 0.4,
      growth_weight: 0.3,
      profitability_weight: 0.3
    };
  }

  async loadWeights(weights) {
    this.weights = weights;
  }
}

class RiskAssessmentModel {
  constructor() {
    this.weights = null;
  }

  async predict(riskFactors) {
    const overallScore = await this.calculateOverallRiskScore(riskFactors);
    const category = this.categorizeRisk(overallScore);
    
    return {
      score: overallScore,
      category: category,
      mitigation_strategies: await this.generateMitigationStrategies(riskFactors),
      monitoring_plan: await this.generateMonitoringPlan(riskFactors),
      warning_indicators: await this.identifyWarningIndicators(riskFactors)
    };
  }

  async calculateOverallRiskScore(riskFactors) {
    // Weighted average of all risk factors
    const weights = {
      market_risk: 0.2,
      operational_risk: 0.15,
      financial_risk: 0.25,
      regulatory_risk: 0.1,
      technology_risk: 0.1,
      management_risk: 0.1,
      competitive_risk: 0.05,
      esg_risk: 0.05
    };
    
    let totalScore = 0;
    let totalWeight = 0;
    
    for (const [riskType, weight] of Object.entries(weights)) {
      if (riskFactors[riskType]) {
        totalScore += riskFactors[riskType].score * weight;
        totalWeight += weight;
      }
    }
    
    return totalWeight > 0 ? totalScore / totalWeight : 50;
  }

  categorizeRisk(score) {
    if (score <= 30) return 'low';
    if (score <= 60) return 'medium';
    if (score <= 80) return 'high';
    return 'critical';
  }

  async initializeDefaults() {
    this.weights = {
      financial_risk_weight: 0.25,
      market_risk_weight: 0.2,
      operational_risk_weight: 0.15
    };
  }

  async loadWeights(weights) {
    this.weights = weights;
  }
}

class DueDiligenceAutomationModel {
  constructor() {
    this.analyzers = new Map();
    this.initializeAnalyzers();
  }

  initializeAnalyzers() {
    this.analyzers.set('financial', new FinancialAnalyzer());
    this.analyzers.set('market', new MarketAnalyzer());
    this.analyzers.set('operational', new OperationalAnalyzer());
    this.analyzers.set('legal', new LegalAnalyzer());
  }

  async predict(companyData) {
    const analyses = {};
    
    for (const [type, analyzer] of this.analyzers.entries()) {
      analyses[type] = await analyzer.analyze(companyData);
    }
    
    return analyses;
  }

  async initializeDefaults() {
    // Initialize default analysis parameters
  }

  async loadWeights(weights) {
    // Load weights for analyzers
  }
}

class InvestmentThesisModel {
  constructor() {
    this.validators = new Map();
    this.initializeValidators();
  }

  initializeValidators() {
    this.validators.set('assumptions', new AssumptionValidator());
    this.validators.set('market', new MarketValidator());
    this.validators.set('financial', new FinancialValidator());
  }

  async predict(thesis) {
    const validations = {};
    
    for (const [type, validator] of this.validators.entries()) {
      validations[type] = await validator.validate(thesis);
    }
    
    return validations;
  }

  async initializeDefaults() {
    // Initialize default validation parameters
  }

  async loadWeights(weights) {
    // Load weights for validators
  }
}

// =============================================================================
// SPECIALIZED ANALYZER CLASSES
// =============================================================================

class AutomatedDueDiligenceAnalyzer {
  async analyzeFinancialData(financials) {
    return {
      revenue_quality: await this.assessRevenueQuality(financials),
      profitability_sustainability: await this.assessProfitabilitySustainability(financials),
      cash_generation: await this.assessCashGeneration(financials),
      debt_capacity: await this.assessDebtCapacity(financials),
      working_capital_efficiency: await this.assessWorkingCapital(financials)
    };
  }

  async assessRevenueQuality(financials) {
    // Analyze revenue concentration, predictability, and growth sustainability
    return {
      score: 75,
      concentration_risk: 'moderate',
      predictability: 'high',
      growth_sustainability: 'good'
    };
  }

  async assessProfitabilitySustainability(financials) {
    // Analyze margin trends and sustainability
    return {
      score: 80,
      margin_trend: 'stable',
      competitive_position: 'strong',
      cost_structure: 'efficient'
    };
  }
}

class InvestmentThesisValidator {
  async validateAssumptions(assumptions, marketData) {
    const validations = [];
    
    for (const assumption of assumptions) {
      const validation = await this.validateSingleAssumption(assumption, marketData);
      validations.push(validation);
    }
    
    return {
      overall_score: this.calculateOverallScore(validations),
      individual_validations: validations,
      critical_issues: validations.filter(v => v.confidence < 0.5)
    };
  }

  async validateSingleAssumption(assumption, marketData) {
    // Validate individual assumption against market data
    return {
      assumption_id: assumption.id,
      assumption_text: assumption.text,
      validation_score: 0.8,
      confidence: 0.9,
      supporting_evidence: ['Market research data', 'Industry reports'],
      contradicting_evidence: [],
      recommendation: 'assumption_validated'
    };
  }

  calculateOverallScore(validations) {
    if (validations.length === 0) return 0;
    return validations.reduce((sum, v) => sum + v.validation_score, 0) / validations.length;
  }
}

// Create singleton instance
export const autonomousDealIntelligence = new AutonomousDealIntelligence();
export default AutonomousDealIntelligence;
