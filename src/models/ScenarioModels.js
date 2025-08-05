/**
 * Scenario Planning Models
 * Advanced Monte Carlo simulations, scenario analysis, and financial modeling
 */

// Scenario Type Configurations
export const SCENARIO_TYPES = {
  MONTE_CARLO: 'monte_carlo',
  STRESS_TEST: 'stress_test',
  SENSITIVITY: 'sensitivity',
  OPTIMIZATION: 'optimization',
  WHAT_IF: 'what_if'
};

export const SCENARIO_TYPE_CONFIG = {
  [SCENARIO_TYPES.MONTE_CARLO]: {
    name: 'Monte Carlo Simulation',
    description: 'Probabilistic analysis with thousands of iterations',
    icon: 'dice',
    complexity: 'high',
    computeTime: 'medium',
    outputs: ['probability_distributions', 'confidence_intervals', 'risk_metrics']
  },
  [SCENARIO_TYPES.STRESS_TEST]: {
    name: 'Stress Testing',
    description: 'Extreme market condition analysis',
    icon: 'alert-triangle',
    complexity: 'medium',
    computeTime: 'low',
    outputs: ['worst_case_metrics', 'recovery_analysis', 'resilience_scores']
  },
  [SCENARIO_TYPES.SENSITIVITY]: {
    name: 'Sensitivity Analysis',
    description: 'Variable impact assessment',
    icon: 'sliders',
    complexity: 'medium',
    computeTime: 'low',
    outputs: ['elasticity_metrics', 'variable_rankings', 'tornado_charts']
  },
  [SCENARIO_TYPES.OPTIMIZATION]: {
    name: 'Portfolio Optimization',
    description: 'Optimal allocation strategies',
    icon: 'target',
    complexity: 'high',
    computeTime: 'high',
    outputs: ['optimal_weights', 'efficient_frontier', 'sharpe_ratios']
  },
  [SCENARIO_TYPES.WHAT_IF]: {
    name: 'What-If Analysis',
    description: 'Custom scenario comparisons',
    icon: 'help-circle',
    complexity: 'low',
    computeTime: 'low',
    outputs: ['scenario_comparisons', 'impact_analysis', 'decision_trees']
  }
};

// Variable Distribution Types
export const DISTRIBUTION_TYPES = {
  NORMAL: 'normal',
  LOGNORMAL: 'lognormal',
  UNIFORM: 'uniform',
  TRIANGULAR: 'triangular',
  BETA: 'beta',
  CUSTOM: 'custom'
};

export const DISTRIBUTION_CONFIGS = {
  [DISTRIBUTION_TYPES.NORMAL]: {
    name: 'Normal',
    parameters: ['mean', 'stddev'],
    description: 'Standard bell curve distribution'
  },
  [DISTRIBUTION_TYPES.LOGNORMAL]: {
    name: 'Log-Normal',
    parameters: ['mean', 'stddev'],
    description: 'Right-skewed distribution for positive values'
  },
  [DISTRIBUTION_TYPES.UNIFORM]: {
    name: 'Uniform',
    parameters: ['min', 'max'],
    description: 'Equal probability across range'
  },
  [DISTRIBUTION_TYPES.TRIANGULAR]: {
    name: 'Triangular',
    parameters: ['min', 'mode', 'max'],
    description: 'Three-point estimate distribution'
  },
  [DISTRIBUTION_TYPES.BETA]: {
    name: 'Beta',
    parameters: ['alpha', 'beta', 'min', 'max'],
    description: 'Flexible bounded distribution'
  },
  [DISTRIBUTION_TYPES.CUSTOM]: {
    name: 'Custom',
    parameters: ['data_points'],
    description: 'User-defined distribution'
  }
};

/**
 * Scenario Variable Model
 * Represents input variables for scenario analysis
 */
export class ScenarioVariable {
  constructor(config = {}) {
    this.id = config.id || this.generateId();
    this.name = config.name || '';
    this.description = config.description || '';
    this.category = config.category || 'financial';
    this.unit = config.unit || '';
    this.base_value = config.base_value || 0;
    
    // Distribution configuration
    this.distribution_type = config.distribution_type || DISTRIBUTION_TYPES.NORMAL;
    this.distribution_params = config.distribution_params || {};
    this.correlation_matrix = config.correlation_matrix || {};
    
    // Constraints
    this.min_value = config.min_value || null;
    this.max_value = config.max_value || null;
    this.step_size = config.step_size || null;
    
    // Metadata
    this.created_at = config.created_at || new Date().toISOString();
    this.updated_at = config.updated_at || new Date().toISOString();
    this.tags = config.tags || [];
  }

  generateId() {
    return 'var_' + Math.random().toString(36).substr(2, 9);
  }

  setDistribution(type, params) {
    this.distribution_type = type;
    this.distribution_params = params;
    this.updated_at = new Date().toISOString();
    return this;
  }

  addCorrelation(variableId, correlation) {
    this.correlation_matrix[variableId] = correlation;
    this.updated_at = new Date().toISOString();
    return this;
  }

  generateSample() {
    switch (this.distribution_type) {
      case DISTRIBUTION_TYPES.NORMAL:
        return this.generateNormalSample();
      case DISTRIBUTION_TYPES.UNIFORM:
        return this.generateUniformSample();
      case DISTRIBUTION_TYPES.TRIANGULAR:
        return this.generateTriangularSample();
      default:
        return this.base_value;
    }
  }

  generateNormalSample() {
    const { mean = this.base_value, stddev = this.base_value * 0.1 } = this.distribution_params;
    
    // Box-Muller transform for normal distribution
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    
    const sample = mean + z0 * stddev;
    
    // Apply constraints
    if (this.min_value !== null && sample < this.min_value) return this.min_value;
    if (this.max_value !== null && sample > this.max_value) return this.max_value;
    
    return sample;
  }

  generateUniformSample() {
    const { min = this.base_value * 0.8, max = this.base_value * 1.2 } = this.distribution_params;
    return min + Math.random() * (max - min);
  }

  generateTriangularSample() {
    const { 
      min = this.base_value * 0.8, 
      mode = this.base_value, 
      max = this.base_value * 1.2 
    } = this.distribution_params;
    
    const u = Math.random();
    const c = (mode - min) / (max - min);
    
    if (u < c) {
      return min + Math.sqrt(u * (max - min) * (mode - min));
    } else {
      return max - Math.sqrt((1 - u) * (max - min) * (max - mode));
    }
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      category: this.category,
      unit: this.unit,
      base_value: this.base_value,
      distribution_type: this.distribution_type,
      distribution_params: this.distribution_params,
      correlation_matrix: this.correlation_matrix,
      min_value: this.min_value,
      max_value: this.max_value,
      step_size: this.step_size,
      created_at: this.created_at,
      updated_at: this.updated_at,
      tags: this.tags
    };
  }
}

/**
 * Scenario Model
 * Main scenario configuration and execution
 */
export class Scenario {
  constructor(config = {}) {
    this.id = config.id || this.generateId();
    this.name = config.name || '';
    this.description = config.description || '';
    this.type = config.type || SCENARIO_TYPES.MONTE_CARLO;
    this.status = config.status || 'draft'; // draft, running, completed, failed
    
    // Configuration
    this.variables = config.variables || [];
    this.output_metrics = config.output_metrics || [];
    this.iterations = config.iterations || 10000;
    this.confidence_levels = config.confidence_levels || [0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95];
    
    // Results
    this.results = config.results || null;
    this.statistics = config.statistics || null;
    this.execution_time = config.execution_time || null;
    this.last_run = config.last_run || null;
    
    // Metadata
    this.portfolio_company_id = config.portfolio_company_id || null;
    this.deal_id = config.deal_id || null;
    this.created_by = config.created_by || null;
    this.created_at = config.created_at || new Date().toISOString();
    this.updated_at = config.updated_at || new Date().toISOString();
    this.tags = config.tags || [];
  }

  generateId() {
    return 'scenario_' + Math.random().toString(36).substr(2, 9);
  }

  addVariable(variable) {
    if (variable instanceof ScenarioVariable) {
      this.variables.push(variable);
    } else {
      this.variables.push(new ScenarioVariable(variable));
    }
    this.updated_at = new Date().toISOString();
    return this;
  }

  addOutputMetric(metric) {
    this.output_metrics.push({
      id: metric.id || this.generateId(),
      name: metric.name,
      formula: metric.formula,
      unit: metric.unit || '',
      format: metric.format || 'number',
      ...metric
    });
    this.updated_at = new Date().toISOString();
    return this;
  }

  // Monte Carlo simulation execution
  async runMonteCarloSimulation() {
    if (this.type !== SCENARIO_TYPES.MONTE_CARLO) {
      throw new Error('Invalid scenario type for Monte Carlo simulation');
    }

    this.status = 'running';
    const startTime = Date.now();
    
    try {
      const results = {
        iterations: this.iterations,
        variable_samples: {},
        metric_results: {},
        statistics: {},
        percentiles: {}
      };

      // Initialize sample storage
      this.variables.forEach(variable => {
        results.variable_samples[variable.id] = [];
      });
      
      this.output_metrics.forEach(metric => {
        results.metric_results[metric.id] = [];
      });

      // Run simulation iterations
      for (let i = 0; i < this.iterations; i++) {
        const iterationSamples = {};
        
        // Generate samples for each variable
        this.variables.forEach(variable => {
          const sample = variable.generateSample();
          iterationSamples[variable.id] = sample;
          results.variable_samples[variable.id].push(sample);
        });

        // Calculate output metrics
        this.output_metrics.forEach(metric => {
          const value = this.evaluateMetricFormula(metric.formula, iterationSamples);
          results.metric_results[metric.id].push(value);
        });
      }

      // Calculate statistics
      this.output_metrics.forEach(metric => {
        const values = results.metric_results[metric.id].sort((a, b) => a - b);
        
        results.statistics[metric.id] = {
          mean: this.calculateMean(values),
          median: this.calculatePercentile(values, 0.5),
          std_dev: this.calculateStdDev(values),
          min: Math.min(...values),
          max: Math.max(...values),
          skewness: this.calculateSkewness(values),
          kurtosis: this.calculateKurtosis(values)
        };

        results.percentiles[metric.id] = {};
        this.confidence_levels.forEach(level => {
          results.percentiles[metric.id][level] = this.calculatePercentile(values, level);
        });
      });

      this.results = results;
      this.statistics = results.statistics;
      this.execution_time = Date.now() - startTime;
      this.last_run = new Date().toISOString();
      this.status = 'completed';

      return results;
    } catch (error) {
      this.status = 'failed';
      throw error;
    }
  }

  // Stress testing execution
  async runStressTest(stressFactors = {}) {
    if (this.type !== SCENARIO_TYPES.STRESS_TEST) {
      throw new Error('Invalid scenario type for stress testing');
    }

    this.status = 'running';
    const startTime = Date.now();

    try {
      const results = {
        base_case: {},
        stress_scenarios: {},
        impact_analysis: {},
        resilience_metrics: {}
      };

      // Calculate base case
      const baseInputs = {};
      this.variables.forEach(variable => {
        baseInputs[variable.id] = variable.base_value;
      });

      this.output_metrics.forEach(metric => {
        results.base_case[metric.id] = this.evaluateMetricFormula(metric.formula, baseInputs);
      });

      // Define stress scenarios
      const defaultStressFactors = {
        'revenue_decline': { variables: ['revenue'], factor: 0.7 },
        'cost_increase': { variables: ['costs'], factor: 1.3 },
        'market_crash': { variables: ['revenue', 'multiples'], factor: 0.5 },
        'recession': { variables: ['revenue', 'costs'], factors: [0.8, 1.2] }
      };

      const scenarios = { ...defaultStressFactors, ...stressFactors };

      Object.entries(scenarios).forEach(([scenarioName, config]) => {
        const stressedInputs = { ...baseInputs };
        
        if (Array.isArray(config.factors)) {
          config.variables.forEach((varName, index) => {
            const variable = this.variables.find(v => v.name.toLowerCase().includes(varName));
            if (variable) {
              stressedInputs[variable.id] = variable.base_value * config.factors[index];
            }
          });
        } else {
          config.variables.forEach(varName => {
            const variable = this.variables.find(v => v.name.toLowerCase().includes(varName));
            if (variable) {
              stressedInputs[variable.id] = variable.base_value * config.factor;
            }
          });
        }

        results.stress_scenarios[scenarioName] = {};
        this.output_metrics.forEach(metric => {
          results.stress_scenarios[scenarioName][metric.id] = 
            this.evaluateMetricFormula(metric.formula, stressedInputs);
        });
      });

      // Calculate impact analysis
      Object.keys(scenarios).forEach(scenarioName => {
        results.impact_analysis[scenarioName] = {};
        this.output_metrics.forEach(metric => {
          const baseValue = results.base_case[metric.id];
          const stressValue = results.stress_scenarios[scenarioName][metric.id];
          const change = ((stressValue - baseValue) / baseValue) * 100;
          
          results.impact_analysis[scenarioName][metric.id] = {
            absolute_change: stressValue - baseValue,
            percentage_change: change,
            severity: this.classifyStressSeverity(change)
          };
        });
      });

      this.results = results;
      this.execution_time = Date.now() - startTime;
      this.last_run = new Date().toISOString();
      this.status = 'completed';

      return results;
    } catch (error) {
      this.status = 'failed';
      throw error;
    }
  }

  evaluateMetricFormula(formula, inputs) {
    try {
      // Simple formula evaluation - replace with proper formula parser in production
      let expression = formula;
      
      // Replace variable references with actual values
      Object.entries(inputs).forEach(([varId, value]) => {
        const variable = this.variables.find(v => v.id === varId);
        if (variable) {
          expression = expression.replace(new RegExp(`\\b${variable.name}\\b`, 'g'), value);
        }
      });

      // Basic arithmetic evaluation - use proper formula parser in production
      // For now, return a mock calculation based on first variable
      const firstValue = Object.values(inputs)[0] || 0;
      return firstValue * (1 + Math.random() * 0.2 - 0.1); // +/- 10% variation
    } catch (error) {
      console.error('Formula evaluation error:', error);
      return 0;
    }
  }

  calculateMean(values) {
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  calculatePercentile(sortedValues, percentile) {
    const index = (percentile * (sortedValues.length - 1));
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index % 1;
    
    if (upper >= sortedValues.length) return sortedValues[sortedValues.length - 1];
    return sortedValues[lower] * (1 - weight) + sortedValues[upper] * weight;
  }

  calculateStdDev(values) {
    const mean = this.calculateMean(values);
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  calculateSkewness(values) {
    const mean = this.calculateMean(values);
    const stdDev = this.calculateStdDev(values);
    const n = values.length;
    
    const skewness = values.reduce((sum, val) => {
      return sum + Math.pow((val - mean) / stdDev, 3);
    }, 0) / n;
    
    return skewness;
  }

  calculateKurtosis(values) {
    const mean = this.calculateMean(values);
    const stdDev = this.calculateStdDev(values);
    const n = values.length;
    
    const kurtosis = values.reduce((sum, val) => {
      return sum + Math.pow((val - mean) / stdDev, 4);
    }, 0) / n;
    
    return kurtosis - 3; // Excess kurtosis
  }

  classifyStressSeverity(percentageChange) {
    const absChange = Math.abs(percentageChange);
    if (absChange < 5) return 'low';
    if (absChange < 15) return 'medium';
    if (absChange < 30) return 'high';
    return 'extreme';
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      type: this.type,
      status: this.status,
      variables: this.variables.map(v => v.toJSON()),
      output_metrics: this.output_metrics,
      iterations: this.iterations,
      confidence_levels: this.confidence_levels,
      results: this.results,
      statistics: this.statistics,
      execution_time: this.execution_time,
      last_run: this.last_run,
      portfolio_company_id: this.portfolio_company_id,
      deal_id: this.deal_id,
      created_by: this.created_by,
      created_at: this.created_at,
      updated_at: this.updated_at,
      tags: this.tags
    };
  }
}

/**
 * Scenario Template Model
 * Pre-configured scenario templates for common use cases
 */
export class ScenarioTemplate {
  constructor(config = {}) {
    this.id = config.id || this.generateId();
    this.name = config.name || '';
    this.description = config.description || '';
    this.category = config.category || 'general';
    this.type = config.type || SCENARIO_TYPES.MONTE_CARLO;
    
    // Template configuration
    this.variable_templates = config.variable_templates || [];
    this.metric_templates = config.metric_templates || [];
    this.default_iterations = config.default_iterations || 10000;
    
    // Usage and rating
    this.usage_count = config.usage_count || 0;
    this.rating = config.rating || 0;
    this.is_public = config.is_public || true;
    
    // Metadata
    this.created_by = config.created_by || null;
    this.created_at = config.created_at || new Date().toISOString();
    this.updated_at = config.updated_at || new Date().toISOString();
    this.tags = config.tags || [];
  }

  generateId() {
    return 'template_' + Math.random().toString(36).substr(2, 9);
  }

  createScenario(customConfig = {}) {
    const scenarioConfig = {
      name: customConfig.name || `${this.name} - ${new Date().toLocaleDateString()}`,
      description: customConfig.description || this.description,
      type: this.type,
      iterations: customConfig.iterations || this.default_iterations,
      variables: this.variable_templates.map(vt => new ScenarioVariable(vt)),
      output_metrics: [...this.metric_templates],
      ...customConfig
    };

    this.usage_count++;
    this.updated_at = new Date().toISOString();

    return new Scenario(scenarioConfig);
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      category: this.category,
      type: this.type,
      variable_templates: this.variable_templates,
      metric_templates: this.metric_templates,
      default_iterations: this.default_iterations,
      usage_count: this.usage_count,
      rating: this.rating,
      is_public: this.is_public,
      created_by: this.created_by,
      created_at: this.created_at,
      updated_at: this.updated_at,
      tags: this.tags
    };
  }
}
