/**
 * Scenario Planning Service
 * Advanced scenario analysis, Monte Carlo simulations, and optimization tools
 */

import { 
  Scenario, 
  ScenarioVariable, 
  ScenarioTemplate,
  SCENARIO_TYPES,
  DISTRIBUTION_TYPES 
} from '../models/ScenarioModels';

class ScenarioService {
  constructor() {
    this.scenarios = new Map();
    this.templates = new Map();
    this.activeSimulations = new Map();
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return true;

    try {
      // Initialize with mock data
      await this.initializeMockData();
      this.initialized = true;
      console.log('✅ Scenario Planning Service initialized');
      return true;
    } catch (error) {
      console.error('❌ Scenario Planning Service initialization failed:', error);
      return false;
    }
  }

  async initializeMockData() {
    // Create scenario templates
    const templates = [
      {
        id: 'template_lbo_analysis',
        name: 'LBO Analysis Template',
        description: 'Leveraged buyout scenario analysis with debt capacity and returns modeling',
        category: 'private_equity',
        type: SCENARIO_TYPES.MONTE_CARLO,
        variable_templates: [
          {
            id: 'var_revenue',
            name: 'revenue',
            description: 'Annual revenue growth rate',
            unit: '%',
            base_value: 0.08,
            distribution_type: DISTRIBUTION_TYPES.NORMAL,
            distribution_params: { mean: 0.08, stddev: 0.03 },
            min_value: -0.1,
            max_value: 0.25
          },
          {
            id: 'var_ebitda_margin',
            name: 'ebitda_margin',
            description: 'EBITDA margin',
            unit: '%',
            base_value: 0.25,
            distribution_type: DISTRIBUTION_TYPES.TRIANGULAR,
            distribution_params: { min: 0.18, mode: 0.25, max: 0.32 }
          },
          {
            id: 'var_exit_multiple',
            name: 'exit_multiple',
            description: 'Exit EBITDA multiple',
            unit: 'x',
            base_value: 12.5,
            distribution_type: DISTRIBUTION_TYPES.LOGNORMAL,
            distribution_params: { mean: 12.5, stddev: 2.0 }
          },
          {
            id: 'var_debt_ratio',
            name: 'debt_ratio',
            description: 'Debt to EBITDA ratio',
            unit: 'x',
            base_value: 5.5,
            distribution_type: DISTRIBUTION_TYPES.UNIFORM,
            distribution_params: { min: 4.5, max: 6.5 }
          }
        ],
        metric_templates: [
          {
            id: 'metric_irr',
            name: 'IRR',
            formula: '((exit_value / entry_value) ^ (1 / holding_period)) - 1',
            unit: '%',
            format: 'percentage'
          },
          {
            id: 'metric_moic',
            name: 'MOIC',
            formula: 'exit_value / entry_value',
            unit: 'x',
            format: 'multiple'
          },
          {
            id: 'metric_npv',
            name: 'NPV',
            formula: 'exit_value - entry_value',
            unit: '$',
            format: 'currency'
          }
        ],
        usage_count: 47,
        rating: 4.6,
        tags: ['lbo', 'private_equity', 'returns', 'debt']
      },
      {
        id: 'template_growth_analysis',
        name: 'Growth Investment Analysis',
        description: 'High-growth company valuation and scenario modeling',
        category: 'growth_equity',
        type: SCENARIO_TYPES.MONTE_CARLO,
        variable_templates: [
          {
            id: 'var_arr_growth',
            name: 'arr_growth',
            description: 'Annual recurring revenue growth',
            unit: '%',
            base_value: 0.45,
            distribution_type: DISTRIBUTION_TYPES.BETA,
            distribution_params: { alpha: 2, beta: 3, min: 0.2, max: 0.8 }
          },
          {
            id: 'var_churn_rate',
            name: 'churn_rate',
            description: 'Annual customer churn rate',
            unit: '%',
            base_value: 0.08,
            distribution_type: DISTRIBUTION_TYPES.NORMAL,
            distribution_params: { mean: 0.08, stddev: 0.02 }
          },
          {
            id: 'var_cac_ltv_ratio',
            name: 'cac_ltv_ratio',
            description: 'Customer acquisition cost to lifetime value ratio',
            unit: 'x',
            base_value: 3.5,
            distribution_type: DISTRIBUTION_TYPES.TRIANGULAR,
            distribution_params: { min: 2.0, mode: 3.5, max: 5.0 }
          }
        ],
        metric_templates: [
          {
            id: 'metric_enterprise_value',
            name: 'Enterprise Value',
            formula: 'arr * revenue_multiple',
            unit: '$',
            format: 'currency'
          },
          {
            id: 'metric_revenue_multiple',
            name: 'Revenue Multiple',
            formula: 'base_multiple * growth_premium',
            unit: 'x',
            format: 'multiple'
          }
        ],
        usage_count: 32,
        rating: 4.4,
        tags: ['growth', 'saas', 'recurring_revenue', 'valuation']
      },
      {
        id: 'template_market_stress',
        name: 'Market Stress Testing',
        description: 'Portfolio stress testing under adverse market conditions',
        category: 'risk_management',
        type: SCENARIO_TYPES.STRESS_TEST,
        variable_templates: [
          {
            id: 'var_market_decline',
            name: 'market_decline',
            description: 'Overall market valuation decline',
            unit: '%',
            base_value: -0.30,
            distribution_type: DISTRIBUTION_TYPES.UNIFORM,
            distribution_params: { min: -0.50, max: -0.10 }
          },
          {
            id: 'var_credit_spread',
            name: 'credit_spread',
            description: 'Credit spread widening',
            unit: 'bps',
            base_value: 200,
            distribution_type: DISTRIBUTION_TYPES.LOGNORMAL,
            distribution_params: { mean: 200, stddev: 100 }
          }
        ],
        metric_templates: [
          {
            id: 'metric_portfolio_value',
            name: 'Portfolio Value',
            formula: 'sum(company_values)',
            unit: '$',
            format: 'currency'
          },
          {
            id: 'metric_drawdown',
            name: 'Maximum Drawdown',
            formula: '(peak_value - trough_value) / peak_value',
            unit: '%',
            format: 'percentage'
          }
        ],
        usage_count: 28,
        rating: 4.3,
        tags: ['stress_test', 'risk', 'portfolio', 'market_volatility']
      }
    ];

    // Initialize templates
    templates.forEach(templateData => {
      const template = new ScenarioTemplate(templateData);
      this.templates.set(template.id, template);
    });

    // Create sample scenarios
    const scenarios = [
      {
        id: 'scenario_current_lbo',
        name: 'TechCorp LBO Analysis - Base Case',
        description: 'Monte Carlo analysis for TechCorp leveraged buyout with 5-year holding period',
        type: SCENARIO_TYPES.MONTE_CARLO,
        iterations: 10000,
        portfolio_company_id: 'company_techcorp',
        status: 'completed',
        variables: [
          new ScenarioVariable({
            id: 'var_revenue_growth',
            name: 'revenue_growth',
            description: 'Annual revenue growth rate',
            unit: '%',
            base_value: 0.12,
            distribution_type: DISTRIBUTION_TYPES.NORMAL,
            distribution_params: { mean: 0.12, stddev: 0.04 }
          }),
          new ScenarioVariable({
            id: 'var_exit_multiple',
            name: 'exit_multiple',
            description: 'Exit EBITDA multiple',
            unit: 'x',
            base_value: 14.0,
            distribution_type: DISTRIBUTION_TYPES.TRIANGULAR,
            distribution_params: { min: 10.0, mode: 14.0, max: 18.0 }
          })
        ],
        output_metrics: [
          {
            id: 'metric_irr',
            name: 'IRR',
            formula: 'irr_calculation',
            unit: '%',
            format: 'percentage'
          },
          {
            id: 'metric_moic',
            name: 'MOIC',
            formula: 'moic_calculation',
            unit: 'x',
            format: 'multiple'
          }
        ],
        results: {
          iterations: 10000,
          statistics: {
            metric_irr: {
              mean: 0.185,
              median: 0.178,
              std_dev: 0.052,
              min: 0.081,
              max: 0.312
            },
            metric_moic: {
              mean: 2.85,
              median: 2.76,
              std_dev: 0.68,
              min: 1.42,
              max: 4.89
            }
          }
        },
        execution_time: 2340,
        last_run: '2024-01-15T14:30:00Z',
        created_by: 'user_analyst1',
        tags: ['lbo', 'techcorp', 'monte_carlo']
      },
      {
        id: 'scenario_market_stress',
        name: 'Q1 2024 Portfolio Stress Test',
        description: 'Stress testing portfolio under recession scenario',
        type: SCENARIO_TYPES.STRESS_TEST,
        status: 'completed',
        variables: [
          new ScenarioVariable({
            id: 'var_gdp_decline',
            name: 'gdp_decline',
            description: 'GDP contraction',
            unit: '%',
            base_value: -0.08,
            distribution_type: DISTRIBUTION_TYPES.UNIFORM,
            distribution_params: { min: -0.15, max: -0.03 }
          })
        ],
        output_metrics: [
          {
            id: 'metric_portfolio_impact',
            name: 'Portfolio Impact',
            formula: 'portfolio_decline',
            unit: '%',
            format: 'percentage'
          }
        ],
        results: {
          base_case: {
            metric_portfolio_impact: 0
          },
          stress_scenarios: {
            recession: {
              metric_portfolio_impact: -0.24
            },
            severe_recession: {
              metric_portfolio_impact: -0.38
            }
          }
        },
        execution_time: 890,
        last_run: '2024-01-14T09:15:00Z',
        created_by: 'user_riskmanager',
        tags: ['stress_test', 'portfolio', 'recession']
      },
      {
        id: 'scenario_growth_sensitivity',
        name: 'GrowthCo Sensitivity Analysis',
        description: 'Revenue growth sensitivity for high-growth SaaS company',
        type: SCENARIO_TYPES.SENSITIVITY,
        status: 'draft',
        variables: [
          new ScenarioVariable({
            id: 'var_growth_rate',
            name: 'growth_rate',
            description: 'Annual revenue growth',
            unit: '%',
            base_value: 0.35,
            distribution_type: DISTRIBUTION_TYPES.UNIFORM,
            distribution_params: { min: 0.15, max: 0.55 }
          })
        ],
        output_metrics: [
          {
            id: 'metric_valuation',
            name: 'Company Valuation',
            formula: 'dcf_valuation',
            unit: '$',
            format: 'currency'
          }
        ],
        portfolio_company_id: 'company_growthco',
        created_by: 'user_analyst2',
        tags: ['sensitivity', 'growth', 'saas', 'valuation']
      }
    ];

    // Initialize scenarios
    scenarios.forEach(scenarioData => {
      const scenario = new Scenario(scenarioData);
      this.scenarios.set(scenario.id, scenario);
    });
  }

  // Template management
  async getAllTemplates() {
    await this.initialize();
    return Array.from(this.templates.values()).map(template => template.toJSON());
  }

  async getTemplate(templateId) {
    await this.initialize();
    return this.templates.get(templateId)?.toJSON() || null;
  }

  async createTemplate(templateData) {
    await this.initialize();
    const template = new ScenarioTemplate(templateData);
    this.templates.set(template.id, template);
    return template.toJSON();
  }

  // Scenario management
  async getAllScenarios(filters = {}) {
    await this.initialize();
    let scenarios = Array.from(this.scenarios.values());

    // Apply filters
    if (filters.type) {
      scenarios = scenarios.filter(s => s.type === filters.type);
    }
    if (filters.status) {
      scenarios = scenarios.filter(s => s.status === filters.status);
    }
    if (filters.portfolio_company_id) {
      scenarios = scenarios.filter(s => s.portfolio_company_id === filters.portfolio_company_id);
    }
    if (filters.created_by) {
      scenarios = scenarios.filter(s => s.created_by === filters.created_by);
    }

    return scenarios.map(scenario => scenario.toJSON());
  }

  async getScenario(scenarioId) {
    await this.initialize();
    return this.scenarios.get(scenarioId)?.toJSON() || null;
  }

  async createScenario(scenarioData) {
    await this.initialize();
    const scenario = new Scenario(scenarioData);
    this.scenarios.set(scenario.id, scenario);
    return scenario.toJSON();
  }

  async createScenarioFromTemplate(templateId, customConfig = {}) {
    await this.initialize();
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const scenario = template.createScenario(customConfig);
    this.scenarios.set(scenario.id, scenario);
    return scenario.toJSON();
  }

  async updateScenario(scenarioId, updates) {
    await this.initialize();
    const scenario = this.scenarios.get(scenarioId);
    if (!scenario) {
      throw new Error(`Scenario ${scenarioId} not found`);
    }

    Object.assign(scenario, updates);
    scenario.updated_at = new Date().toISOString();
    return scenario.toJSON();
  }

  async deleteScenario(scenarioId) {
    await this.initialize();
    const deleted = this.scenarios.delete(scenarioId);
    if (!deleted) {
      throw new Error(`Scenario ${scenarioId} not found`);
    }
    return { success: true };
  }

  // Scenario execution
  async runScenario(scenarioId, options = {}) {
    await this.initialize();
    const scenario = this.scenarios.get(scenarioId);
    if (!scenario) {
      throw new Error(`Scenario ${scenarioId} not found`);
    }

    // Track active simulation
    this.activeSimulations.set(scenarioId, {
      status: 'running',
      startTime: Date.now(),
      progress: 0
    });

    try {
      let results;
      
      switch (scenario.type) {
        case SCENARIO_TYPES.MONTE_CARLO:
          results = await scenario.runMonteCarloSimulation();
          break;
        case SCENARIO_TYPES.STRESS_TEST:
          results = await scenario.runStressTest(options.stressFactors);
          break;
        default:
          throw new Error(`Scenario type ${scenario.type} not supported for execution`);
      }

      this.activeSimulations.delete(scenarioId);
      return {
        scenario: scenario.toJSON(),
        results,
        execution_time: scenario.execution_time
      };
    } catch (error) {
      this.activeSimulations.delete(scenarioId);
      throw error;
    }
  }

  async getSimulationStatus(scenarioId) {
    await this.initialize();
    return this.activeSimulations.get(scenarioId) || null;
  }

  // Analytics and insights
  async getScenarioAnalytics() {
    await this.initialize();
    const scenarios = Array.from(this.scenarios.values());
    
    const analytics = {
      total_scenarios: scenarios.length,
      by_type: {},
      by_status: {},
      execution_stats: {
        total_runtime: 0,
        average_runtime: 0,
        completed_simulations: 0
      },
      recent_activity: []
    };

    // Count by type and status
    scenarios.forEach(scenario => {
      analytics.by_type[scenario.type] = (analytics.by_type[scenario.type] || 0) + 1;
      analytics.by_status[scenario.status] = (analytics.by_status[scenario.status] || 0) + 1;
      
      if (scenario.execution_time) {
        analytics.execution_stats.total_runtime += scenario.execution_time;
        analytics.execution_stats.completed_simulations++;
      }
    });

    if (analytics.execution_stats.completed_simulations > 0) {
      analytics.execution_stats.average_runtime = 
        analytics.execution_stats.total_runtime / analytics.execution_stats.completed_simulations;
    }

    // Recent activity (last 10 scenarios by update time)
    analytics.recent_activity = scenarios
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, 10)
      .map(scenario => ({
        id: scenario.id,
        name: scenario.name,
        type: scenario.type,
        status: scenario.status,
        updated_at: scenario.updated_at,
        created_by: scenario.created_by
      }));

    return analytics;
  }

  async getPortfolioScenarioSummary(portfolioCompanyId) {
    await this.initialize();
    const scenarios = Array.from(this.scenarios.values())
      .filter(s => s.portfolio_company_id === portfolioCompanyId);

    return {
      company_id: portfolioCompanyId,
      total_scenarios: scenarios.length,
      by_type: scenarios.reduce((acc, s) => {
        acc[s.type] = (acc[s.type] || 0) + 1;
        return acc;
      }, {}),
      by_status: scenarios.reduce((acc, s) => {
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
      }, {}),
      recent_scenarios: scenarios
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
        .slice(0, 5)
        .map(s => ({
          id: s.id,
          name: s.name,
          type: s.type,
          status: s.status,
          last_run: s.last_run
        }))
    };
  }

  // Utility methods
  async exportScenario(scenarioId, format = 'json') {
    await this.initialize();
    const scenario = this.scenarios.get(scenarioId);
    if (!scenario) {
      throw new Error(`Scenario ${scenarioId} not found`);
    }

    const data = scenario.toJSON();

    switch (format) {
      case 'json':
        return JSON.stringify(data, null, 2);
      case 'csv':
        // Simple CSV export for results
        if (data.results && data.results.statistics) {
          const headers = ['Metric', 'Mean', 'Median', 'Std Dev', 'Min', 'Max'];
          const rows = Object.entries(data.results.statistics).map(([metricId, stats]) => {
            const metric = data.output_metrics.find(m => m.id === metricId);
            return [
              metric?.name || metricId,
              stats.mean.toFixed(4),
              stats.median.toFixed(4),
              stats.std_dev.toFixed(4),
              stats.min.toFixed(4),
              stats.max.toFixed(4)
            ];
          });
          return [headers, ...rows].map(row => row.join(',')).join('\n');
        }
        return 'No results data available';
      default:
        throw new Error(`Export format ${format} not supported`);
    }
  }

  async importScenario(data, format = 'json') {
    await this.initialize();
    
    let scenarioData;
    switch (format) {
      case 'json':
        scenarioData = typeof data === 'string' ? JSON.parse(data) : data;
        break;
      default:
        throw new Error(`Import format ${format} not supported`);
    }

    const scenario = new Scenario(scenarioData);
    this.scenarios.set(scenario.id, scenario);
    return scenario.toJSON();
  }
}

// Export singleton instance
export const scenarioService = new ScenarioService();
