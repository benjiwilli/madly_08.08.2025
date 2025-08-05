/**
 * Portfolio Operations Hub Service
 * Business logic for portfolio company management, performance tracking, and value creation
 */

import { PortfolioCompany, PortfolioInitiative, ValueCreationOpportunity, PORTFOLIO_STAGES } from '../models/PortfolioOperationsModels.js';
import { auditService } from './auditService.js';
import analyticsEngine from '../utils/analytics.js';
import { rbacService } from './rbacService.js';

class PortfolioOperationsService {
  constructor() {
    this.portfolioCompanies = new Map();
    this.portfolioInitiatives = new Map();
    this.valueCreationOpportunities = new Map();
    this.performanceCache = new Map();
    this.dashboardData = null;
    this.lastCacheUpdate = null;
    
    // Initialize with mock data for demo
    this.initializeMockData();
  }

  /**
   * Initialize mock data for demonstration
   */
  async initializeMockData() {
    try {
      // Mock portfolio companies
      const mockCompanies = [
        {
          id: 'pc_techflow_2024',
          company_name: 'TechFlow Solutions',
          industry: 'Technology',
          sector: 'Software',
          subsector: 'Enterprise SaaS',
          acquisition_date: '2023-08-15T00:00:00.000Z',
          investment_amount: 25000000,
          ownership_percentage: 65,
          current_valuation: 45000000,
          entry_multiple: 12.5,
          target_multiple: 25.0,
          current_stage: PORTFOLIO_STAGES.OPTIMIZATION,
          stage_start_date: '2024-06-01T00:00:00.000Z',
          management_team: {
            ceo: 'Sarah Chen',
            cfo: 'Michael Rodriguez',
            cto: 'David Kim',
            coo: 'Lisa Johnson'
          },
          financial_metrics: {
            annual_revenue: 8500000,
            ebitda: 2125000,
            ebitda_margin: 0.25,
            cash_flow: 1800000,
            burn_rate: 350000
          },
          key_initiatives: ['cloud_migration', 'ai_integration', 'international_expansion']
        },
        {
          id: 'pc_healthtech_2024',
          company_name: 'HealthTech Analytics',
          industry: 'Healthcare',
          sector: 'Technology',
          subsector: 'Healthcare IT',
          acquisition_date: '2024-01-20T00:00:00.000Z',
          investment_amount: 18000000,
          ownership_percentage: 72,
          current_valuation: 28000000,
          entry_multiple: 15.0,
          target_multiple: 30.0,
          current_stage: PORTFOLIO_STAGES.STABILIZATION,
          stage_start_date: '2024-05-15T00:00:00.000Z',
          management_team: {
            ceo: 'Dr. James Wilson',
            cfo: 'Maria Santos',
            cto: 'Robert Chang',
            cmo: 'Jennifer Adams'
          },
          financial_metrics: {
            annual_revenue: 5200000,
            ebitda: 1040000,
            ebitda_margin: 0.20,
            cash_flow: 890000,
            burn_rate: 280000
          },
          key_initiatives: ['compliance_upgrade', 'product_enhancement', 'sales_acceleration']
        },
        {
          id: 'pc_finserv_2023',
          company_name: 'FinServ Innovations',
          industry: 'Financial Services',
          sector: 'Fintech',
          subsector: 'Payment Processing',
          acquisition_date: '2023-03-10T00:00:00.000Z',
          investment_amount: 35000000,
          ownership_percentage: 58,
          current_valuation: 75000000,
          entry_multiple: 18.5,
          target_multiple: 35.0,
          current_stage: PORTFOLIO_STAGES.GROWTH,
          stage_start_date: '2024-03-01T00:00:00.000Z',
          management_team: {
            ceo: 'Alex Thompson',
            cfo: 'Emily Zhang',
            cto: 'Marcus Johnson',
            cpo: 'Nicole Brown'
          },
          financial_metrics: {
            annual_revenue: 12800000,
            ebitda: 3840000,
            ebitda_margin: 0.30,
            cash_flow: 3200000,
            burn_rate: 180000
          },
          key_initiatives: ['market_expansion', 'platform_scaling', 'strategic_partnerships']
        }
      ];

      // Create portfolio company instances
      for (const companyData of mockCompanies) {
        const company = new PortfolioCompany(companyData);
        this.portfolioCompanies.set(company.id, company);
      }

      // Mock portfolio initiatives
      const mockInitiatives = [
        {
          title: 'Digital Transformation Program',
          description: 'Cross-portfolio digital transformation initiative focusing on cloud migration and automation',
          category: 'technology',
          priority: 'high',
          portfolio_companies: ['pc_techflow_2024', 'pc_healthtech_2024'],
          lead_sponsor: 'Technology Partner',
          target_completion: '2024-12-31T00:00:00.000Z',
          status: 'in_progress',
          progress_percentage: 65,
          expected_value: 8500000,
          budget_allocated: 2500000,
          budget_spent: 1625000
        },
        {
          title: 'Revenue Optimization Initiative',
          description: 'Comprehensive revenue growth strategy across high-potential portfolio companies',
          category: 'revenue',
          priority: 'high',
          portfolio_companies: ['pc_finserv_2023', 'pc_techflow_2024'],
          lead_sponsor: 'Operating Partner',
          target_completion: '2024-10-15T00:00:00.000Z',
          status: 'in_progress',
          progress_percentage: 42,
          expected_value: 15000000,
          budget_allocated: 3200000,
          budget_spent: 1440000
        },
        {
          title: 'ESG Compliance Upgrade',
          description: 'Environmental, Social, and Governance compliance enhancement across portfolio',
          category: 'compliance',
          priority: 'medium',
          portfolio_companies: ['pc_techflow_2024', 'pc_healthtech_2024', 'pc_finserv_2023'],
          lead_sponsor: 'Compliance Officer',
          target_completion: '2025-03-31T00:00:00.000Z',
          status: 'planning',
          progress_percentage: 15,
          expected_value: 5000000,
          budget_allocated: 1800000,
          budget_spent: 270000
        }
      ];

      // Create initiative instances
      for (const initiativeData of mockInitiatives) {
        const initiative = new PortfolioInitiative(initiativeData);
        this.portfolioInitiatives.set(initiative.id, initiative);
      }

      // Mock value creation opportunities
      const mockOpportunities = [
        {
          title: 'AI-Powered Analytics Implementation',
          description: 'Implement advanced AI analytics to improve operational efficiency and customer insights',
          category: 'technology',
          priority: 'high',
          portfolio_company_id: 'pc_techflow_2024',
          estimated_value: 4200000,
          confidence_level: 'high',
          value_type: 'revenue_growth',
          implementation_timeline: 120,
          status: 'in_progress'
        },
        {
          title: 'Cost Structure Optimization',
          description: 'Comprehensive cost reduction through process automation and vendor consolidation',
          category: 'operational',
          priority: 'medium',
          portfolio_company_id: 'pc_healthtech_2024',
          estimated_value: 1800000,
          confidence_level: 'medium',
          value_type: 'cost_savings',
          implementation_timeline: 90,
          status: 'identified'
        },
        {
          title: 'Market Expansion Strategy',
          description: 'Geographic expansion into European markets with localized product offerings',
          category: 'strategic',
          priority: 'high',
          portfolio_company_id: 'pc_finserv_2023',
          estimated_value: 12500000,
          confidence_level: 'medium',
          value_type: 'revenue_growth',
          implementation_timeline: 180,
          status: 'in_progress'
        }
      ];

      // Create opportunity instances
      for (const opportunityData of mockOpportunities) {
        const opportunity = new ValueCreationOpportunity(opportunityData);
        this.valueCreationOpportunities.set(opportunity.id, opportunity);
      }

      await this.refreshDashboardData();
      
      console.log('Portfolio Operations mock data initialized successfully');
    } catch (error) {
      console.error('Error initializing Portfolio Operations mock data:', error);
    }
  }

  /**
   * Portfolio Company Management
   */
  async createPortfolioCompany(companyData) {
    try {
      const canCreate = await rbacService.checkPermission('portfolio:create');
      if (!canCreate) {
        throw new Error('Insufficient permissions to create portfolio company');
      }

      const company = new PortfolioCompany(companyData);
      this.portfolioCompanies.set(company.id, company);

      await auditService.logActivity({
        action: 'portfolio_company_created',
        entity_type: 'portfolio_company',
        entity_id: company.id,
        details: {
          company_name: company.company_name,
          investment_amount: company.investment_amount,
          ownership_percentage: company.ownership_percentage
        }
      });

      await analyticsEngine.trackEvent('portfolio_company_created', {
        company_id: company.id,
        industry: company.industry,
        investment_amount: company.investment_amount
      });

      await this.refreshDashboardData();
      return company;
    } catch (error) {
      console.error('Error creating portfolio company:', error);
      throw error;
    }
  }

  async getPortfolioCompany(companyId) {
    const company = this.portfolioCompanies.get(companyId);
    if (!company) {
      throw new Error(`Portfolio company not found: ${companyId}`);
    }
    return company;
  }

  async updatePortfolioCompany(companyId, updateData) {
    try {
      const canUpdate = await rbacService.checkPermission('portfolio:update');
      if (!canUpdate) {
        throw new Error('Insufficient permissions to update portfolio company');
      }

      const company = await this.getPortfolioCompany(companyId);
      const originalData = { ...company };

      // Update fields
      Object.keys(updateData).forEach(key => {
        if (updateData[key] !== undefined) {
          company[key] = updateData[key];
        }
      });

      company.updated_at = new Date().toISOString();

      // Recalculate performance score if KPIs were updated
      if (updateData.kpi_scores || updateData.financial_metrics || updateData.operational_metrics) {
        company.calculatePerformanceScore();
      }

      await auditService.logActivity({
        action: 'portfolio_company_updated',
        entity_type: 'portfolio_company',
        entity_id: companyId,
        details: {
          updated_fields: Object.keys(updateData),
          previous_performance_score: originalData.performance_score,
          new_performance_score: company.performance_score
        }
      });

      await this.refreshDashboardData();
      return company;
    } catch (error) {
      console.error('Error updating portfolio company:', error);
      throw error;
    }
  }

  async getAllPortfolioCompanies(filters = {}) {
    let companies = Array.from(this.portfolioCompanies.values());

    // Apply filters
    if (filters.stage) {
      companies = companies.filter(c => c.current_stage === filters.stage);
    }
    if (filters.industry) {
      companies = companies.filter(c => c.industry === filters.industry);
    }
    if (filters.performance_min) {
      companies = companies.filter(c => c.performance_score >= filters.performance_min);
    }
    if (filters.performance_max) {
      companies = companies.filter(c => c.performance_score <= filters.performance_max);
    }

    // Sort by specified field
    if (filters.sort_by) {
      companies.sort((a, b) => {
        const aVal = a[filters.sort_by] || 0;
        const bVal = b[filters.sort_by] || 0;
        return filters.sort_order === 'desc' ? bVal - aVal : aVal - bVal;
      });
    }

    return companies;
  }

  /**
   * Performance Analytics
   */
  async getPortfolioPerformanceAnalytics() {
    const companies = Array.from(this.portfolioCompanies.values());
    
    const analytics = {
      total_companies: companies.length,
      total_investment: companies.reduce((sum, c) => sum + c.investment_amount, 0),
      total_valuation: companies.reduce((sum, c) => sum + c.current_valuation, 0),
      average_performance_score: companies.length > 0 ? 
        Math.round(companies.reduce((sum, c) => sum + c.performance_score, 0) / companies.length) : 0,
      performance_distribution: this.getPerformanceDistribution(companies),
      stage_distribution: this.getStageDistribution(companies),
      industry_performance: this.getIndustryPerformance(companies),
      value_creation_summary: this.getValueCreationSummary(),
      risk_overview: this.getRiskOverview(companies),
      trends: this.getPerformanceTrends(companies)
    };

    return analytics;
  }

  getPerformanceDistribution(companies) {
    const distribution = {
      excellent: 0, // 90-100
      good: 0,      // 75-89
      average: 0,   // 60-74
      poor: 0       // <60
    };

    companies.forEach(company => {
      const score = company.performance_score;
      if (score >= 90) distribution.excellent++;
      else if (score >= 75) distribution.good++;
      else if (score >= 60) distribution.average++;
      else distribution.poor++;
    });

    return distribution;
  }

  getStageDistribution(companies) {
    const distribution = {};
    Object.values(PORTFOLIO_STAGES).forEach(stage => {
      distribution[stage] = companies.filter(c => c.current_stage === stage).length;
    });
    return distribution;
  }

  getIndustryPerformance(companies) {
    const industryGroups = companies.reduce((groups, company) => {
      const industry = company.industry;
      if (!groups[industry]) {
        groups[industry] = [];
      }
      groups[industry].push(company);
      return groups;
    }, {});

    const industryPerformance = {};
    Object.entries(industryGroups).forEach(([industry, companies]) => {
      const avgScore = companies.reduce((sum, c) => sum + c.performance_score, 0) / companies.length;
      const totalInvestment = companies.reduce((sum, c) => sum + c.investment_amount, 0);
      const totalValuation = companies.reduce((sum, c) => sum + c.current_valuation, 0);
      
      industryPerformance[industry] = {
        company_count: companies.length,
        average_performance: Math.round(avgScore),
        total_investment: totalInvestment,
        total_valuation: totalValuation,
        average_multiple: totalInvestment > 0 ? totalValuation / totalInvestment : 0
      };
    });

    return industryPerformance;
  }

  getValueCreationSummary() {
    const opportunities = Array.from(this.valueCreationOpportunities.values());
    
    return {
      total_opportunities: opportunities.length,
      total_estimated_value: opportunities.reduce((sum, o) => sum + o.estimated_value, 0),
      total_realized_value: opportunities.reduce((sum, o) => sum + o.realized_value, 0),
      opportunities_by_status: {
        identified: opportunities.filter(o => o.status === 'identified').length,
        in_progress: opportunities.filter(o => o.status === 'in_progress').length,
        completed: opportunities.filter(o => o.status === 'completed').length
      },
      high_priority_count: opportunities.filter(o => o.priority === 'high').length
    };
  }

  getRiskOverview(companies) {
    const risks = {
      high_risk_companies: 0,
      overdue_stages: 0,
      underperforming: 0,
      valuation_concerns: 0
    };

    companies.forEach(company => {
      const riskAssessment = company.getRiskAssessment();
      
      if (riskAssessment.some(r => r.level === 'high')) {
        risks.high_risk_companies++;
      }
      
      if (company.isStageOverdue()) {
        risks.overdue_stages++;
      }
      
      if (company.performance_score < 60) {
        risks.underperforming++;
      }
      
      if (company.getCurrentMultiple() < company.target_multiple * 0.7) {
        risks.valuation_concerns++;
      }
    });

    return risks;
  }

  getPerformanceTrends(companies) {
    // Mock trend data - in real implementation, this would come from historical data
    const trends = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      
      const avgScore = companies.length > 0 ? 
        companies.reduce((sum, c) => sum + c.performance_score, 0) / companies.length : 0;
      
      trends.push({
        period: date.toISOString().substr(0, 7),
        average_performance: Math.round(avgScore + (Math.random() - 0.5) * 10),
        total_valuation: companies.reduce((sum, c) => sum + c.current_valuation, 0)
      });
    }
    
    return trends;
  }

  /**
   * Initiative Management
   */
  async createPortfolioInitiative(initiativeData) {
    try {
      const canCreate = await rbacService.checkPermission('initiatives:create');
      if (!canCreate) {
        throw new Error('Insufficient permissions to create portfolio initiative');
      }

      const initiative = new PortfolioInitiative(initiativeData);
      this.portfolioInitiatives.set(initiative.id, initiative);

      await auditService.logActivity({
        action: 'portfolio_initiative_created',
        entity_type: 'portfolio_initiative',
        entity_id: initiative.id,
        details: {
          title: initiative.title,
          category: initiative.category,
          expected_value: initiative.expected_value
        }
      });

      await this.refreshDashboardData();
      return initiative;
    } catch (error) {
      console.error('Error creating portfolio initiative:', error);
      throw error;
    }
  }

  async updateInitiativeProgress(initiativeId, progress, notes = '') {
    try {
      const initiative = this.portfolioInitiatives.get(initiativeId);
      if (!initiative) {
        throw new Error(`Portfolio initiative not found: ${initiativeId}`);
      }

      initiative.updateProgress(progress, notes);

      await auditService.logActivity({
        action: 'initiative_progress_updated',
        entity_type: 'portfolio_initiative',
        entity_id: initiativeId,
        details: {
          progress: progress,
          notes: notes
        }
      });

      await this.refreshDashboardData();
      return initiative;
    } catch (error) {
      console.error('Error updating initiative progress:', error);
      throw error;
    }
  }

  async getAllPortfolioInitiatives(filters = {}) {
    let initiatives = Array.from(this.portfolioInitiatives.values());

    if (filters.status) {
      initiatives = initiatives.filter(i => i.status === filters.status);
    }
    if (filters.priority) {
      initiatives = initiatives.filter(i => i.priority === filters.priority);
    }
    if (filters.category) {
      initiatives = initiatives.filter(i => i.category === filters.category);
    }

    return initiatives;
  }

  /**
   * Value Creation Opportunities
   */
  async createValueCreationOpportunity(opportunityData) {
    try {
      const opportunity = new ValueCreationOpportunity(opportunityData);
      this.valueCreationOpportunities.set(opportunity.id, opportunity);

      await auditService.logActivity({
        action: 'value_creation_opportunity_created',
        entity_type: 'value_creation_opportunity',
        entity_id: opportunity.id,
        details: {
          title: opportunity.title,
          estimated_value: opportunity.estimated_value,
          portfolio_company_id: opportunity.portfolio_company_id
        }
      });

      await this.refreshDashboardData();
      return opportunity;
    } catch (error) {
      console.error('Error creating value creation opportunity:', error);
      throw error;
    }
  }

  async startOpportunityImplementation(opportunityId) {
    try {
      const opportunity = this.valueCreationOpportunities.get(opportunityId);
      if (!opportunity) {
        throw new Error(`Value creation opportunity not found: ${opportunityId}`);
      }

      opportunity.startImplementation();

      await auditService.logActivity({
        action: 'opportunity_implementation_started',
        entity_type: 'value_creation_opportunity',
        entity_id: opportunityId,
        details: {
          expected_completion: opportunity.expected_completion
        }
      });

      await this.refreshDashboardData();
      return opportunity;
    } catch (error) {
      console.error('Error starting opportunity implementation:', error);
      throw error;
    }
  }

  async getAllValueCreationOpportunities(filters = {}) {
    let opportunities = Array.from(this.valueCreationOpportunities.values());

    if (filters.status) {
      opportunities = opportunities.filter(o => o.status === filters.status);
    }
    if (filters.priority) {
      opportunities = opportunities.filter(o => o.priority === filters.priority);
    }
    if (filters.portfolio_company_id) {
      opportunities = opportunities.filter(o => o.portfolio_company_id === filters.portfolio_company_id);
    }

    return opportunities;
  }

  /**
   * Dashboard Data Management
   */
  async refreshDashboardData() {
    try {
      this.dashboardData = {
        portfolio_overview: await this.getPortfolioPerformanceAnalytics(),
        recent_activities: await this.getRecentActivities(),
        key_alerts: await this.getKeyAlerts(),
        performance_metrics: await this.getKeyPerformanceMetrics(),
        updated_at: new Date().toISOString()
      };

      this.lastCacheUpdate = new Date().toISOString();
      return this.dashboardData;
    } catch (error) {
      console.error('Error refreshing dashboard data:', error);
      throw error;
    }
  }

  async getDashboardData() {
    if (!this.dashboardData || this.shouldRefreshCache()) {
      await this.refreshDashboardData();
    }
    return this.dashboardData;
  }

  shouldRefreshCache() {
    if (!this.lastCacheUpdate) return true;
    const lastUpdate = new Date(this.lastCacheUpdate);
    const now = new Date();
    const cacheAge = (now - lastUpdate) / (1000 * 60); // minutes
    return cacheAge > 15; // Refresh every 15 minutes
  }

  async getRecentActivities(limit = 10) {
    // Mock recent activities - in real implementation, this would come from audit log
    const activities = [
      {
        id: 'act_1',
        type: 'performance_update',
        description: 'TechFlow Solutions performance score updated to 87',
        company_id: 'pc_techflow_2024',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        priority: 'medium'
      },
      {
        id: 'act_2',
        type: 'milestone_completed',
        description: 'Digital Transformation Program milestone completed',
        initiative_id: 'initiative_1',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        priority: 'high'
      },
      {
        id: 'act_3',
        type: 'opportunity_identified',
        description: 'New value creation opportunity identified for HealthTech Analytics',
        company_id: 'pc_healthtech_2024',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        priority: 'medium'
      }
    ];

    return activities.slice(0, limit);
  }

  async getKeyAlerts() {
    const companies = Array.from(this.portfolioCompanies.values());
    const initiatives = Array.from(this.portfolioInitiatives.values());
    const opportunities = Array.from(this.valueCreationOpportunities.values());

    const alerts = [];

    // Performance alerts
    companies.forEach(company => {
      if (company.performance_score < 60) {
        alerts.push({
          id: `alert_perf_${company.id}`,
          type: 'performance',
          severity: 'high',
          title: 'Low Performance Score',
          description: `${company.company_name} performance score is ${company.performance_score}`,
          entity_id: company.id,
          entity_type: 'portfolio_company'
        });
      }

      if (company.isStageOverdue()) {
        alerts.push({
          id: `alert_stage_${company.id}`,
          type: 'timeline',
          severity: 'medium',
          title: 'Stage Overdue',
          description: `${company.company_name} is overdue in ${company.current_stage} stage`,
          entity_id: company.id,
          entity_type: 'portfolio_company'
        });
      }
    });

    // Initiative alerts
    initiatives.forEach(initiative => {
      if (initiative.isOverdue()) {
        alerts.push({
          id: `alert_init_${initiative.id}`,
          type: 'initiative',
          severity: 'high',
          title: 'Initiative Overdue',
          description: `${initiative.title} is past target completion date`,
          entity_id: initiative.id,
          entity_type: 'portfolio_initiative'
        });
      }
    });

    // Opportunity alerts
    opportunities.forEach(opportunity => {
      if (opportunity.isOverdue()) {
        alerts.push({
          id: `alert_opp_${opportunity.id}`,
          type: 'opportunity',
          severity: 'medium',
          title: 'Opportunity Overdue',
          description: `${opportunity.title} implementation is overdue`,
          entity_id: opportunity.id,
          entity_type: 'value_creation_opportunity'
        });
      }
    });

    return alerts;
  }

  async getKeyPerformanceMetrics() {
    const companies = Array.from(this.portfolioCompanies.values());
    const initiatives = Array.from(this.portfolioInitiatives.values());
    const opportunities = Array.from(this.valueCreationOpportunities.values());

    return {
      portfolio_value: companies.reduce((sum, c) => sum + c.current_valuation, 0),
      average_performance: companies.length > 0 ? 
        Math.round(companies.reduce((sum, c) => sum + c.performance_score, 0) / companies.length) : 0,
      active_initiatives: initiatives.filter(i => i.status === 'in_progress').length,
      value_creation_pipeline: opportunities.reduce((sum, o) => sum + o.estimated_value, 0),
      companies_at_risk: companies.filter(c => c.performance_score < 60).length
    };
  }

  /**
   * Search and filtering
   */
  async searchPortfolio(query, filters = {}) {
    const searchTerms = query.toLowerCase().split(' ');
    const results = {
      companies: [],
      initiatives: [],
      opportunities: []
    };

    // Search companies
    const companies = await this.getAllPortfolioCompanies(filters);
    results.companies = companies.filter(company => {
      const searchText = `${company.company_name} ${company.industry} ${company.sector} ${company.subsector}`.toLowerCase();
      return searchTerms.every(term => searchText.includes(term));
    });

    // Search initiatives
    const initiatives = await this.getAllPortfolioInitiatives(filters);
    results.initiatives = initiatives.filter(initiative => {
      const searchText = `${initiative.title} ${initiative.description} ${initiative.category}`.toLowerCase();
      return searchTerms.every(term => searchText.includes(term));
    });

    // Search opportunities
    const opportunities = await this.getAllValueCreationOpportunities(filters);
    results.opportunities = opportunities.filter(opportunity => {
      const searchText = `${opportunity.title} ${opportunity.description} ${opportunity.category}`.toLowerCase();
      return searchTerms.every(term => searchText.includes(term));
    });

    return results;
  }

  /**
   * Bulk operations
   */
  async bulkUpdateCompanyKPIs(updates) {
    try {
      const results = [];
      
      for (const update of updates) {
        const { company_id, kpi_scores } = update;
        const company = this.portfolioCompanies.get(company_id);
        
        if (company) {
          Object.entries(kpi_scores).forEach(([kpi, score]) => {
            company.updateKPI(kpi, score);
          });
          
          results.push({
            company_id,
            success: true,
            new_performance_score: company.performance_score
          });
        } else {
          results.push({
            company_id,
            success: false,
            error: 'Company not found'
          });
        }
      }

      await auditService.logActivity({
        action: 'bulk_kpi_update',
        entity_type: 'portfolio_company',
        details: {
          updated_count: results.filter(r => r.success).length,
          failed_count: results.filter(r => !r.success).length
        }
      });

      await this.refreshDashboardData();
      return results;
    } catch (error) {
      console.error('Error in bulk KPI update:', error);
      throw error;
    }
  }
}

export const portfolioOperationsService = new PortfolioOperationsService();
export default portfolioOperationsService;
