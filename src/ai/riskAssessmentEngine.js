/**
 * Risk Assessment Engine
 * Phase 9.1: Advanced risk assessment with early warning systems
 * Provides comprehensive risk analysis and monitoring for M&A deals
 */

import { multiTenantDB } from '../services/multiTenantDatabase.js';
import { marketDataService } from '../services/marketDataService.js';

class RiskAssessmentEngine {
  constructor() {
    this.riskModels = new Map();
    this.warningThresholds = new Map();
    this.monitoringRules = new Map();
    this.initializeRiskModels();
  }

  // =============================================================================
  // RISK MODEL INITIALIZATION
  // =============================================================================

  initializeRiskModels() {
    // Market Risk Model
    this.riskModels.set('market', new MarketRiskModel());
    
    // Credit Risk Model
    this.riskModels.set('credit', new CreditRiskModel());
    
    // Operational Risk Model
    this.riskModels.set('operational', new OperationalRiskModel());
    
    // Regulatory Risk Model
    this.riskModels.set('regulatory', new RegulatoryRiskModel());
    
    // Technology Risk Model
    this.riskModels.set('technology', new TechnologyRiskModel());
    
    // ESG Risk Model
    this.riskModels.set('esg', new ESGRiskModel());
    
    // Liquidity Risk Model
    this.riskModels.set('liquidity', new LiquidityRiskModel());
    
    // Concentration Risk Model
    this.riskModels.set('concentration', new ConcentrationRiskModel());

    this.initializeWarningThresholds();
    this.initializeMonitoringRules();
  }

  initializeWarningThresholds() {
    this.warningThresholds.set('market_volatility', 0.3);
    this.warningThresholds.set('credit_deterioration', 0.2);
    this.warningThresholds.set('liquidity_stress', 0.25);
    this.warningThresholds.set('regulatory_change', 0.4);
    this.warningThresholds.set('operational_disruption', 0.35);
    this.warningThresholds.set('esg_incident', 0.3);
    this.warningThresholds.set('technology_obsolescence', 0.4);
    this.warningThresholds.set('concentration_increase', 0.5);
  }

  initializeMonitoringRules() {
    // Define monitoring frequency and triggers for each risk type
    this.monitoringRules.set('market', {
      frequency: 'daily',
      triggers: ['volatility_spike', 'correlation_break', 'liquidity_dry_up'],
      escalation_threshold: 0.7
    });
    
    this.monitoringRules.set('credit', {
      frequency: 'weekly',
      triggers: ['rating_downgrade', 'covenant_breach', 'payment_delay'],
      escalation_threshold: 0.6
    });
    
    this.monitoringRules.set('operational', {
      frequency: 'monthly',
      triggers: ['key_person_departure', 'system_failure', 'supplier_disruption'],
      escalation_threshold: 0.5
    });
  }

  // =============================================================================
  // COMPREHENSIVE RISK ASSESSMENT
  // =============================================================================

  /**
   * Perform comprehensive risk assessment
   * @param {Object} dealData - Deal information
   * @param {Object} targetCompany - Target company data
   * @returns {Promise<Object>} Comprehensive risk assessment
   */
  async performComprehensiveRiskAssessment(dealData, targetCompany) {
    try {
      const assessment = {
        deal_id: dealData.id,
        company_id: targetCompany.id,
        assessment_date: new Date().toISOString(),
        risk_categories: {}
      };

      // Assess each risk category
      for (const [riskType, model] of this.riskModels.entries()) {
        assessment.risk_categories[riskType] = await this.assessRiskCategory(
          riskType, 
          model, 
          dealData, 
          targetCompany
        );
      }

      // Calculate overall risk score
      assessment.overall_risk = await this.calculateOverallRisk(assessment.risk_categories);
      
      // Generate risk matrix
      assessment.risk_matrix = await this.generateRiskMatrix(assessment.risk_categories);
      
      // Identify critical risks
      assessment.critical_risks = await this.identifyCriticalRisks(assessment.risk_categories);
      
      // Generate mitigation strategies
      assessment.mitigation_strategies = await this.generateMitigationStrategies(assessment);
      
      // Set up monitoring framework
      assessment.monitoring_framework = await this.setupMonitoringFramework(assessment);
      
      // Generate early warning system
      assessment.early_warning_system = await this.setupEarlyWarningSystem(assessment);

      // Store assessment
      await this.storeRiskAssessment(assessment);
      
      return assessment;
    } catch (error) {
      console.error('Failed to perform comprehensive risk assessment:', error);
      throw error;
    }
  }

  /**
   * Assess individual risk category
   * @param {string} riskType - Type of risk
   * @param {Object} model - Risk model
   * @param {Object} dealData - Deal data
   * @param {Object} targetCompany - Target company data
   * @returns {Promise<Object>} Risk category assessment
   */
  async assessRiskCategory(riskType, model, dealData, targetCompany) {
    const riskData = await this.prepareRiskData(riskType, dealData, targetCompany);
    const assessment = await model.assess(riskData);
    
    return {
      risk_type: riskType,
      risk_score: assessment.score,
      risk_level: this.categorizeRiskLevel(assessment.score),
      key_factors: assessment.factors,
      probability: assessment.probability,
      impact: assessment.impact,
      time_horizon: assessment.timeHorizon,
      confidence: assessment.confidence,
      sub_risks: assessment.subRisks || [],
      indicators: assessment.indicators || [],
      scenarios: assessment.scenarios || []
    };
  }

  /**
   * Calculate overall risk score
   * @param {Object} riskCategories - All risk category assessments
   * @returns {Promise<Object>} Overall risk assessment
   */
  async calculateOverallRisk(riskCategories) {
    const weights = {
      market: 0.20,
      credit: 0.18,
      operational: 0.15,
      regulatory: 0.12,
      technology: 0.10,
      liquidity: 0.10,
      concentration: 0.08,
      esg: 0.07
    };

    let weightedScore = 0;
    let totalWeight = 0;
    const riskBreakdown = {};

    for (const [riskType, riskAssessment] of Object.entries(riskCategories)) {
      const weight = weights[riskType] || 0.05;
      weightedScore += riskAssessment.risk_score * weight;
      totalWeight += weight;
      riskBreakdown[riskType] = {
        score: riskAssessment.risk_score,
        weight: weight,
        contribution: riskAssessment.risk_score * weight
      };
    }

    const overallScore = totalWeight > 0 ? weightedScore / totalWeight : 0;

    return {
      overall_score: overallScore,
      risk_level: this.categorizeRiskLevel(overallScore),
      breakdown: riskBreakdown,
      dominant_risks: await this.identifyDominantRisks(riskCategories),
      risk_trend: await this.calculateRiskTrend(riskCategories),
      confidence_level: await this.calculateOverallConfidence(riskCategories)
    };
  }

  // =============================================================================
  // EARLY WARNING SYSTEM
  // =============================================================================

  /**
   * Setup early warning system
   * @param {Object} assessment - Risk assessment
   * @returns {Promise<Object>} Early warning system configuration
   */
  async setupEarlyWarningSystem(assessment) {
    const warningSystem = {
      monitoring_rules: {},
      alert_thresholds: {},
      escalation_paths: {},
      automated_responses: {}
    };

    for (const [riskType, riskData] of Object.entries(assessment.risk_categories)) {
      // Set monitoring rules for this risk type
      warningSystem.monitoring_rules[riskType] = await this.defineMonitoringRules(riskType, riskData);
      
      // Set alert thresholds
      warningSystem.alert_thresholds[riskType] = await this.defineAlertThresholds(riskType, riskData);
      
      // Define escalation paths
      warningSystem.escalation_paths[riskType] = await this.defineEscalationPaths(riskType, riskData);
      
      // Set automated responses
      warningSystem.automated_responses[riskType] = await this.defineAutomatedResponses(riskType, riskData);
    }

    // Setup global monitoring
    warningSystem.global_monitoring = await this.setupGlobalMonitoring(assessment);
    
    return warningSystem;
  }

  /**
   * Monitor risks in real-time
   * @param {string} dealId - Deal ID to monitor
   * @returns {Promise<Object>} Current risk status
   */
  async monitorRisks(dealId) {
    try {
      const currentAssessment = await this.getCurrentRiskAssessment(dealId);
      if (!currentAssessment) {
        throw new Error('No risk assessment found for deal');
      }

      const monitoringResults = {
        deal_id: dealId,
        monitoring_timestamp: new Date().toISOString(),
        risk_status: {},
        alerts: [],
        recommendations: []
      };

      // Monitor each risk category
      for (const [riskType, riskData] of Object.entries(currentAssessment.risk_categories)) {
        const currentStatus = await this.checkRiskStatus(riskType, riskData, dealId);
        monitoringResults.risk_status[riskType] = currentStatus;
        
        // Check for alerts
        const alerts = await this.checkForAlerts(riskType, currentStatus, riskData);
        monitoringResults.alerts.push(...alerts);
        
        // Generate recommendations
        const recommendations = await this.generateMonitoringRecommendations(riskType, currentStatus);
        monitoringResults.recommendations.push(...recommendations);
      }

      // Calculate overall risk change
      monitoringResults.overall_risk_change = await this.calculateRiskChange(currentAssessment, monitoringResults);
      
      // Store monitoring results
      await this.storeMonitoringResults(monitoringResults);
      
      return monitoringResults;
    } catch (error) {
      console.error('Failed to monitor risks:', error);
      throw error;
    }
  }

  /**
   * Generate risk alerts
   * @param {Object} monitoringResults - Monitoring results
   * @returns {Promise<Array>} Risk alerts
   */
  async generateRiskAlerts(monitoringResults) {
    const alerts = [];

    for (const alert of monitoringResults.alerts) {
      if (alert.severity === 'high' || alert.severity === 'critical') {
        alerts.push({
          id: this.generateAlertId(),
          deal_id: monitoringResults.deal_id,
          risk_type: alert.risk_type,
          severity: alert.severity,
          message: alert.message,
          threshold_breached: alert.threshold_breached,
          current_value: alert.current_value,
          recommended_actions: alert.recommended_actions,
          escalation_required: alert.escalation_required,
          created_at: new Date().toISOString()
        });
      }
    }

    // Store alerts
    for (const alert of alerts) {
      await this.storeRiskAlert(alert);
    }

    return alerts;
  }

  // =============================================================================
  // RISK MITIGATION
  // =============================================================================

  /**
   * Generate mitigation strategies
   * @param {Object} assessment - Risk assessment
   * @returns {Promise<Object>} Mitigation strategies
   */
  async generateMitigationStrategies(assessment) {
    const strategies = {
      immediate_actions: [],
      short_term_strategies: [],
      long_term_strategies: [],
      contingency_plans: []
    };

    for (const [riskType, riskData] of Object.entries(assessment.risk_categories)) {
      if (riskData.risk_level === 'high' || riskData.risk_level === 'critical') {
        const riskStrategies = await this.generateRiskSpecificStrategies(riskType, riskData);
        
        strategies.immediate_actions.push(...riskStrategies.immediate);
        strategies.short_term_strategies.push(...riskStrategies.short_term);
        strategies.long_term_strategies.push(...riskStrategies.long_term);
        strategies.contingency_plans.push(...riskStrategies.contingency);
      }
    }

    // Prioritize strategies
    strategies.prioritized_actions = await this.prioritizeMitigationActions(strategies);
    
    return strategies;
  }

  /**
   * Generate risk-specific mitigation strategies
   * @param {string} riskType - Type of risk
   * @param {Object} riskData - Risk data
   * @returns {Promise<Object>} Risk-specific strategies
   */
  async generateRiskSpecificStrategies(riskType, riskData) {
    const model = this.riskModels.get(riskType);
    if (model && model.generateStrategies) {
      return await model.generateStrategies(riskData);
    }

    // Default strategies based on risk type
    const defaultStrategies = {
      market: {
        immediate: ['Implement hedging strategies', 'Review exposure limits'],
        short_term: ['Diversify portfolio', 'Adjust position sizing'],
        long_term: ['Develop market-neutral strategies', 'Build resilient portfolio'],
        contingency: ['Emergency liquidation plan', 'Stress testing protocols']
      },
      credit: {
        immediate: ['Review credit limits', 'Assess counterparty exposure'],
        short_term: ['Tighten credit policies', 'Enhance monitoring'],
        long_term: ['Diversify credit exposure', 'Build reserves'],
        contingency: ['Default management procedures', 'Recovery strategies']
      }
    };

    return defaultStrategies[riskType] || {
      immediate: ['Assess current exposure'],
      short_term: ['Develop monitoring plan'],
      long_term: ['Build risk management framework'],
      contingency: ['Prepare response procedures']
    };
  }

  // =============================================================================
  // RISK SCENARIO ANALYSIS
  // =============================================================================

  /**
   * Perform scenario analysis
   * @param {Object} dealData - Deal data
   * @param {Array} scenarios - Scenarios to analyze
   * @returns {Promise<Object>} Scenario analysis results
   */
  async performScenarioAnalysis(dealData, scenarios) {
    const analysis = {
      deal_id: dealData.id,
      analysis_date: new Date().toISOString(),
      scenarios: {}
    };

    for (const scenario of scenarios) {
      analysis.scenarios[scenario.name] = await this.analyzeScenario(dealData, scenario);
    }

    // Calculate scenario probabilities
    analysis.scenario_probabilities = await this.calculateScenarioProbabilities(analysis.scenarios);
    
    // Generate expected outcomes
    analysis.expected_outcomes = await this.calculateExpectedOutcomes(analysis.scenarios);
    
    // Identify worst-case scenarios
    analysis.worst_case_scenarios = await this.identifyWorstCaseScenarios(analysis.scenarios);
    
    return analysis;
  }

  /**
   * Analyze individual scenario
   * @param {Object} dealData - Deal data
   * @param {Object} scenario - Scenario to analyze
   * @returns {Promise<Object>} Scenario analysis
   */
  async analyzeScenario(dealData, scenario) {
    const scenarioAssessment = {
      scenario_name: scenario.name,
      probability: scenario.probability,
      assumptions: scenario.assumptions,
      risk_impacts: {}
    };

    // Assess impact on each risk category
    for (const [riskType, model] of this.riskModels.entries()) {
      scenarioAssessment.risk_impacts[riskType] = await model.assessScenarioImpact(scenario);
    }

    // Calculate overall scenario impact
    scenarioAssessment.overall_impact = await this.calculateScenarioImpact(scenarioAssessment.risk_impacts);
    
    // Generate scenario-specific recommendations
    scenarioAssessment.recommendations = await this.generateScenarioRecommendations(scenarioAssessment);
    
    return scenarioAssessment;
  }

  // =============================================================================
  // UTILITY METHODS
  // =============================================================================

  categorizeRiskLevel(score) {
    if (score <= 25) return 'low';
    if (score <= 50) return 'medium';
    if (score <= 75) return 'high';
    return 'critical';
  }

  async prepareRiskData(riskType, dealData, targetCompany) {
    const baseData = {
      deal_size: dealData.deal_size,
      industry: dealData.industry,
      geography: dealData.geography,
      company_data: targetCompany
    };

    // Add risk-specific data
    switch (riskType) {
      case 'market':
        baseData.market_data = await marketDataService.getMarketData(dealData.industry);
        break;
      case 'credit':
        baseData.financial_data = targetCompany.financials;
        baseData.credit_history = targetCompany.credit_history;
        break;
      case 'operational':
        baseData.operations_data = targetCompany.operations;
        baseData.management_data = targetCompany.management;
        break;
      default:
        break;
    }

    return baseData;
  }

  generateAlertId() {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async storeRiskAssessment(assessment) {
    try {
      await multiTenantDB.query('risk_assessments', {
        operation: 'insert',
        data: {
          deal_id: assessment.deal_id,
          company_id: assessment.company_id,
          assessment_data: assessment,
          overall_risk_score: assessment.overall_risk.overall_score,
          risk_level: assessment.overall_risk.risk_level,
          created_at: assessment.assessment_date
        }
      });
    } catch (error) {
      console.error('Failed to store risk assessment:', error);
    }
  }

  async storeMonitoringResults(results) {
    try {
      await multiTenantDB.query('risk_monitoring_results', {
        operation: 'insert',
        data: {
          deal_id: results.deal_id,
          monitoring_data: results,
          alert_count: results.alerts.length,
          created_at: results.monitoring_timestamp
        }
      });
    } catch (error) {
      console.error('Failed to store monitoring results:', error);
    }
  }

  async storeRiskAlert(alert) {
    try {
      await multiTenantDB.query('risk_alerts', {
        operation: 'insert',
        data: alert
      });
    } catch (error) {
      console.error('Failed to store risk alert:', error);
    }
  }
}

// =============================================================================
// SPECIALIZED RISK MODELS
// =============================================================================

class MarketRiskModel {
  async assess(riskData) {
    const marketData = riskData.market_data || {};
    
    return {
      score: this.calculateMarketRiskScore(marketData),
      factors: ['Market volatility', 'Sector performance', 'Economic indicators'],
      probability: 0.3,
      impact: 0.7,
      timeHorizon: '6-12 months',
      confidence: 0.8,
      indicators: ['VIX index', 'Sector beta', 'Correlation coefficients']
    };
  }

  calculateMarketRiskScore(marketData) {
    let score = 50; // Base score
    
    if (marketData.volatility > 0.3) score += 20;
    if (marketData.sector_performance < -0.1) score += 15;
    if (marketData.economic_outlook === 'negative') score += 10;
    
    return Math.min(100, Math.max(0, score));
  }

  async assessScenarioImpact(scenario) {
    // Assess how scenario affects market risk
    return {
      impact_score: 0.6,
      probability_change: 0.1,
      affected_factors: ['volatility', 'liquidity']
    };
  }
}

class CreditRiskModel {
  async assess(riskData) {
    const financialData = riskData.financial_data || {};
    
    return {
      score: this.calculateCreditRiskScore(financialData),
      factors: ['Debt-to-equity ratio', 'Interest coverage', 'Credit history'],
      probability: 0.25,
      impact: 0.8,
      timeHorizon: '12-24 months',
      confidence: 0.85,
      indicators: ['Credit rating', 'Debt service coverage', 'Working capital']
    };
  }

  calculateCreditRiskScore(financialData) {
    let score = 30; // Base score (credit risk typically lower for M&A targets)
    
    const debtToEquity = financialData.debt_to_equity || 0;
    if (debtToEquity > 2) score += 25;
    else if (debtToEquity > 1) score += 15;
    
    const interestCoverage = financialData.interest_coverage || 10;
    if (interestCoverage < 2) score += 30;
    else if (interestCoverage < 5) score += 15;
    
    return Math.min(100, Math.max(0, score));
  }

  async assessScenarioImpact(scenario) {
    return {
      impact_score: 0.7,
      probability_change: 0.15,
      affected_factors: ['creditworthiness', 'default_probability']
    };
  }
}

class OperationalRiskModel {
  async assess(riskData) {
    const operationsData = riskData.operations_data || {};
    
    return {
      score: this.calculateOperationalRiskScore(operationsData),
      factors: ['Key person dependency', 'Process maturity', 'System reliability'],
      probability: 0.4,
      impact: 0.5,
      timeHorizon: '3-12 months',
      confidence: 0.7,
      indicators: ['Employee turnover', 'System uptime', 'Process automation']
    };
  }

  calculateOperationalRiskScore(operationsData) {
    let score = 40; // Base score
    
    if (operationsData.key_person_dependency === 'high') score += 20;
    if (operationsData.process_maturity === 'low') score += 15;
    if (operationsData.system_reliability < 0.95) score += 10;
    
    return Math.min(100, Math.max(0, score));
  }

  async assessScenarioImpact(scenario) {
    return {
      impact_score: 0.5,
      probability_change: 0.2,
      affected_factors: ['operational_efficiency', 'business_continuity']
    };
  }
}

class RegulatoryRiskModel {
  async assess(riskData) {
    const industry = riskData.industry;
    const geography = riskData.geography;
    
    return {
      score: this.calculateRegulatoryRiskScore(industry, geography),
      factors: ['Regulatory changes', 'Compliance requirements', 'Political stability'],
      probability: 0.2,
      impact: 0.6,
      timeHorizon: '6-18 months',
      confidence: 0.6,
      indicators: ['Regulatory announcements', 'Policy changes', 'Compliance audits']
    };
  }

  calculateRegulatoryRiskScore(industry, geography) {
    let score = 25; // Base score
    
    // Industry-specific regulatory risk
    const highRegIndustries = ['healthcare', 'financial_services', 'energy', 'telecommunications'];
    if (highRegIndustries.includes(industry)) score += 20;
    
    // Geography-specific risk
    const highRegGeos = ['EU', 'China', 'India'];
    if (highRegGeos.includes(geography)) score += 15;
    
    return Math.min(100, Math.max(0, score));
  }

  async assessScenarioImpact(scenario) {
    return {
      impact_score: 0.4,
      probability_change: 0.1,
      affected_factors: ['compliance_costs', 'operational_constraints']
    };
  }
}

class TechnologyRiskModel {
  async assess(riskData) {
    const techData = riskData.company_data.technology || {};
    
    return {
      score: this.calculateTechnologyRiskScore(techData),
      factors: ['Technology obsolescence', 'Cybersecurity', 'System integration'],
      probability: 0.35,
      impact: 0.45,
      timeHorizon: '12-36 months',
      confidence: 0.75,
      indicators: ['Technology age', 'Security incidents', 'Integration complexity']
    };
  }

  calculateTechnologyRiskScore(techData) {
    let score = 35; // Base score
    
    if (techData.system_age > 5) score += 15;
    if (techData.security_rating === 'poor') score += 25;
    if (techData.integration_complexity === 'high') score += 20;
    
    return Math.min(100, Math.max(0, score));
  }

  async assessScenarioImpact(scenario) {
    return {
      impact_score: 0.3,
      probability_change: 0.05,
      affected_factors: ['system_reliability', 'competitive_advantage']
    };
  }
}

class ESGRiskModel {
  async assess(riskData) {
    const companyData = riskData.company_data;
    
    return {
      score: this.calculateESGRiskScore(companyData),
      factors: ['Environmental impact', 'Social responsibility', 'Governance quality'],
      probability: 0.15,
      impact: 0.4,
      timeHorizon: '6-24 months',
      confidence: 0.65,
      indicators: ['ESG ratings', 'Sustainability metrics', 'Governance scores']
    };
  }

  calculateESGRiskScore(companyData) {
    let score = 20; // Base score (ESG risks often emerge over time)
    
    const esgRating = companyData.esg_rating || 'B';
    if (esgRating === 'D' || esgRating === 'F') score += 30;
    else if (esgRating === 'C') score += 15;
    
    if (companyData.environmental_incidents > 0) score += 20;
    if (companyData.governance_issues > 0) score += 15;
    
    return Math.min(100, Math.max(0, score));
  }

  async assessScenarioImpact(scenario) {
    return {
      impact_score: 0.25,
      probability_change: 0.05,
      affected_factors: ['reputation', 'regulatory_pressure']
    };
  }
}

class LiquidityRiskModel {
  async assess(riskData) {
    const financialData = riskData.financial_data || {};
    
    return {
      score: this.calculateLiquidityRiskScore(financialData),
      factors: ['Cash reserves', 'Credit facilities', 'Working capital'],
      probability: 0.2,
      impact: 0.9,
      timeHorizon: '3-6 months',
      confidence: 0.9,
      indicators: ['Current ratio', 'Quick ratio', 'Cash burn rate']
    };
  }

  calculateLiquidityRiskScore(financialData) {
    let score = 25; // Base score
    
    const currentRatio = financialData.current_ratio || 1.5;
    if (currentRatio < 1) score += 40;
    else if (currentRatio < 1.2) score += 20;
    
    const cashReserves = financialData.cash_reserves_months || 6;
    if (cashReserves < 3) score += 30;
    else if (cashReserves < 6) score += 15;
    
    return Math.min(100, Math.max(0, score));
  }

  async assessScenarioImpact(scenario) {
    return {
      impact_score: 0.8,
      probability_change: 0.3,
      affected_factors: ['cash_flow', 'funding_availability']
    };
  }
}

class ConcentrationRiskModel {
  async assess(riskData) {
    const companyData = riskData.company_data;
    
    return {
      score: this.calculateConcentrationRiskScore(companyData),
      factors: ['Customer concentration', 'Supplier concentration', 'Geographic concentration'],
      probability: 0.3,
      impact: 0.6,
      timeHorizon: '6-12 months',
      confidence: 0.8,
      indicators: ['Top 5 customer %', 'Key supplier dependency', 'Geographic revenue split']
    };
  }

  calculateConcentrationRiskScore(companyData) {
    let score = 30; // Base score
    
    const top5CustomerPercent = companyData.top5_customer_percent || 40;
    if (top5CustomerPercent > 70) score += 30;
    else if (top5CustomerPercent > 50) score += 20;
    else if (top5CustomerPercent > 30) score += 10;
    
    const keySupplierDependency = companyData.key_supplier_dependency || 'medium';
    if (keySupplierDependency === 'high') score += 20;
    else if (keySupplierDependency === 'medium') score += 10;
    
    return Math.min(100, Math.max(0, score));
  }

  async assessScenarioImpact(scenario) {
    return {
      impact_score: 0.5,
      probability_change: 0.1,
      affected_factors: ['revenue_stability', 'supply_chain_resilience']
    };
  }
}

// Create singleton instance
export const riskAssessmentEngine = new RiskAssessmentEngine();
export default RiskAssessmentEngine;