/**
 * Portfolio Operations Hub Models
 * Data models for portfolio company management, performance tracking, and operational excellence
 */

// Portfolio company operational stages
export const PORTFOLIO_STAGES = {
  INTEGRATION: 'integration',
  STABILIZATION: 'stabilization', 
  OPTIMIZATION: 'optimization',
  GROWTH: 'growth',
  EXIT_PREP: 'exit_prep'
};

export const PORTFOLIO_STAGE_CONFIG = {
  [PORTFOLIO_STAGES.INTEGRATION]: {
    name: 'Integration',
    description: 'Post-acquisition integration and onboarding',
    color: '#F59E0B',
    typical_duration: 180,
    key_objectives: ['systems_integration', 'team_alignment', 'process_standardization']
  },
  [PORTFOLIO_STAGES.STABILIZATION]: {
    name: 'Stabilization',
    description: 'Business stabilization and performance baseline',
    color: '#3B82F6',
    typical_duration: 120,
    key_objectives: ['performance_stability', 'risk_mitigation', 'culture_integration']
  },
  [PORTFOLIO_STAGES.OPTIMIZATION]: {
    name: 'Optimization',
    description: 'Operational efficiency and margin improvement',
    color: '#8B5CF6',
    typical_duration: 240,
    key_objectives: ['cost_optimization', 'process_improvement', 'technology_upgrade']
  },
  [PORTFOLIO_STAGES.GROWTH]: {
    name: 'Growth',
    description: 'Revenue expansion and market development',
    color: '#10B981',
    typical_duration: 365,
    key_objectives: ['revenue_growth', 'market_expansion', 'product_development']
  },
  [PORTFOLIO_STAGES.EXIT_PREP]: {
    name: 'Exit Preparation',
    description: 'Exit readiness and value maximization',
    color: '#EF4444',
    typical_duration: 180,
    key_objectives: ['value_optimization', 'exit_preparation', 'buyer_positioning']
  }
};

// Performance tracking categories
export const KPI_CATEGORIES = {
  FINANCIAL: 'financial',
  OPERATIONAL: 'operational',
  CUSTOMER: 'customer',
  EMPLOYEE: 'employee',
  STRATEGIC: 'strategic'
};

export const KPI_CATEGORY_CONFIG = {
  [KPI_CATEGORIES.FINANCIAL]: {
    name: 'Financial Performance',
    icon: 'DollarSign',
    weight: 0.35,
    kpis: ['revenue', 'ebitda', 'cash_flow', 'margins', 'working_capital']
  },
  [KPI_CATEGORIES.OPERATIONAL]: {
    name: 'Operational Excellence',
    icon: 'Settings',
    weight: 0.25,
    kpis: ['efficiency_ratio', 'quality_score', 'automation_level', 'process_maturity']
  },
  [KPI_CATEGORIES.CUSTOMER]: {
    name: 'Customer Success',
    icon: 'Users',
    weight: 0.20,
    kpis: ['nps_score', 'retention_rate', 'acquisition_cost', 'lifetime_value']
  },
  [KPI_CATEGORIES.EMPLOYEE]: {
    name: 'Team & Culture',
    icon: 'Heart',
    weight: 0.15,
    kpis: ['engagement_score', 'retention_rate', 'productivity_index', 'culture_score']
  },
  [KPI_CATEGORIES.STRATEGIC]: {
    name: 'Strategic Progress',
    icon: 'Target',
    weight: 0.05,
    kpis: ['milestone_completion', 'initiative_success', 'market_position', 'innovation_index']
  }
};

/**
 * Portfolio Company Class
 * Comprehensive portfolio company management and tracking
 */
export class PortfolioCompany {
  constructor(data = {}) {
    this.id = data.id || `pc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.company_name = data.company_name || '';
    this.industry = data.industry || '';
    this.sector = data.sector || '';
    this.subsector = data.subsector || '';
    
    // Investment details
    this.acquisition_date = data.acquisition_date;
    this.investment_amount = data.investment_amount || 0;
    this.ownership_percentage = data.ownership_percentage || 0;
    this.current_valuation = data.current_valuation || 0;
    this.entry_multiple = data.entry_multiple || 0;
    this.target_multiple = data.target_multiple || 0;
    
    // Operational details
    this.current_stage = data.current_stage || PORTFOLIO_STAGES.INTEGRATION;
    this.stage_start_date = data.stage_start_date || new Date().toISOString();
    this.management_team = data.management_team || {};
    this.board_composition = data.board_composition || [];
    this.key_initiatives = data.key_initiatives || [];
    
    // Performance tracking
    this.performance_score = data.performance_score || 0;
    this.kpi_scores = data.kpi_scores || {};
    this.financial_metrics = data.financial_metrics || {};
    this.operational_metrics = data.operational_metrics || {};
    this.milestones = data.milestones || [];
    
    // Risk and compliance
    this.risk_profile = data.risk_profile || 'medium';
    this.compliance_status = data.compliance_status || 'compliant';
    this.critical_issues = data.critical_issues || [];
    
    // Timestamps
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
    this.last_review_date = data.last_review_date;
    
    // Calculate scores if not provided
    if (!data.performance_score) {
      this.calculatePerformanceScore();
    }
  }

  /**
   * Calculate comprehensive performance score
   */
  calculatePerformanceScore() {
    let totalScore = 0;
    let totalWeight = 0;

    Object.entries(KPI_CATEGORY_CONFIG).forEach(([category, config]) => {
      const categoryScore = this.calculateCategoryScore(category);
      if (categoryScore > 0) {
        totalScore += categoryScore * config.weight;
        totalWeight += config.weight;
      }
    });

    this.performance_score = totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
    this.updated_at = new Date().toISOString();
  }

  calculateCategoryScore(category) {
    const categoryConfig = KPI_CATEGORY_CONFIG[category];
    if (!categoryConfig) return 0;

    const scores = [];
    categoryConfig.kpis.forEach(kpi => {
      if (this.kpi_scores[kpi]) {
        scores.push(this.kpi_scores[kpi]);
      }
    });

    if (scores.length === 0) {
      // Generate mock scores for demo
      return Math.floor(Math.random() * 30) + 60;
    }

    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  }

  /**
   * Get days in current stage
   */
  getDaysInStage() {
    const stageStart = new Date(this.stage_start_date);
    const now = new Date();
    return Math.ceil((now - stageStart) / (1000 * 60 * 60 * 24));
  }

  /**
   * Get expected stage completion date
   */
  getExpectedStageCompletion() {
    const stageConfig = PORTFOLIO_STAGE_CONFIG[this.current_stage];
    if (!stageConfig) return null;

    const stageStart = new Date(this.stage_start_date);
    const completionDate = new Date(stageStart.getTime() + stageConfig.typical_duration * 24 * 60 * 60 * 1000);
    return completionDate.toISOString();
  }

  /**
   * Check if stage is overdue
   */
  isStageOverdue() {
    const expectedCompletion = this.getExpectedStageCompletion();
    if (!expectedCompletion) return false;
    return new Date() > new Date(expectedCompletion);
  }

  /**
   * Get current value creation multiple
   */
  getCurrentMultiple() {
    if (!this.investment_amount || this.investment_amount === 0) return 0;
    return this.current_valuation / this.investment_amount;
  }

  /**
   * Get unrealized gain
   */
  getUnrealizedGain() {
    return this.current_valuation - this.investment_amount;
  }

  /**
   * Get ROI percentage
   */
  getROI() {
    if (!this.investment_amount || this.investment_amount === 0) return 0;
    return ((this.current_valuation - this.investment_amount) / this.investment_amount) * 100;
  }

  /**
   * Get holding period in days
   */
  getHoldingPeriod() {
    if (!this.acquisition_date) return 0;
    const acquisition = new Date(this.acquisition_date);
    const now = new Date();
    return Math.ceil((now - acquisition) / (1000 * 60 * 60 * 24));
  }

  /**
   * Advance to next stage
   */
  advanceStage() {
    const stages = Object.values(PORTFOLIO_STAGES);
    const currentIndex = stages.indexOf(this.current_stage);
    
    if (currentIndex < stages.length - 1) {
      this.current_stage = stages[currentIndex + 1];
      this.stage_start_date = new Date().toISOString();
      this.updated_at = new Date().toISOString();
      return true;
    }
    return false;
  }

  /**
   * Add milestone
   */
  addMilestone(milestone) {
    const newMilestone = {
      id: `milestone_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: milestone.title,
      description: milestone.description,
      category: milestone.category,
      target_date: milestone.target_date,
      completion_date: milestone.completion_date,
      status: milestone.status || 'pending',
      impact: milestone.impact || 'medium',
      created_at: new Date().toISOString()
    };

    this.milestones.push(newMilestone);
    this.updated_at = new Date().toISOString();
    return newMilestone;
  }

  /**
   * Update KPI score
   */
  updateKPI(kpiName, score, period = 'current') {
    if (!this.kpi_scores[period]) {
      this.kpi_scores[period] = {};
    }
    
    this.kpi_scores[period][kpiName] = score;
    this.calculatePerformanceScore();
    this.updated_at = new Date().toISOString();
  }

  /**
   * Get performance trend
   */
  getPerformanceTrend(periods = 12) {
    // Mock trend data for demo
    const trend = [];
    let baseScore = this.performance_score;
    
    for (let i = periods; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      
      const variance = (Math.random() - 0.5) * 10;
      const score = Math.max(0, Math.min(100, baseScore + variance));
      
      trend.push({
        date: date.toISOString().substr(0, 7), // YYYY-MM format
        score: Math.round(score)
      });
      
      baseScore = score;
    }
    
    return trend;
  }

  /**
   * Get risk assessment
   */
  getRiskAssessment() {
    const risks = [];
    
    // Performance-based risks
    if (this.performance_score < 60) {
      risks.push({
        category: 'performance',
        level: 'high',
        description: 'Below-target performance metrics',
        impact: 'operational'
      });
    }
    
    // Stage timing risks
    if (this.isStageOverdue()) {
      risks.push({
        category: 'timeline',
        level: 'medium',
        description: 'Stage duration exceeds expected timeline',
        impact: 'strategic'
      });
    }
    
    // Financial risks
    const currentMultiple = this.getCurrentMultiple();
    if (currentMultiple < this.target_multiple * 0.7) {
      risks.push({
        category: 'valuation',
        level: 'high',
        description: 'Current valuation below target trajectory',
        impact: 'financial'
      });
    }
    
    return risks;
  }
}

/**
 * Portfolio Initiative Class
 * Tracks strategic initiatives across portfolio companies
 */
export class PortfolioInitiative {
  constructor(data = {}) {
    this.id = data.id || `init_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.title = data.title || '';
    this.description = data.description || '';
    this.category = data.category || 'operational';
    this.priority = data.priority || 'medium';
    
    // Scope and assignment
    this.portfolio_companies = data.portfolio_companies || [];
    this.lead_sponsor = data.lead_sponsor || '';
    this.initiative_owner = data.initiative_owner || '';
    this.working_group = data.working_group || [];
    
    // Timeline and progress
    this.start_date = data.start_date || new Date().toISOString();
    this.target_completion = data.target_completion;
    this.actual_completion = data.actual_completion;
    this.status = data.status || 'planning';
    this.progress_percentage = data.progress_percentage || 0;
    
    // Impact and value
    this.expected_value = data.expected_value || 0;
    this.realized_value = data.realized_value || 0;
    this.success_metrics = data.success_metrics || [];
    this.impact_assessment = data.impact_assessment || {};
    
    // Resources and budget
    this.budget_allocated = data.budget_allocated || 0;
    this.budget_spent = data.budget_spent || 0;
    this.resource_requirements = data.resource_requirements || [];
    
    // Tracking
    this.milestones = data.milestones || [];
    this.updates = data.updates || [];
    this.risks = data.risks || [];
    
    // Timestamps
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  /**
   * Update progress
   */
  updateProgress(percentage, notes = '') {
    this.progress_percentage = Math.max(0, Math.min(100, percentage));
    
    if (percentage >= 100 && !this.actual_completion) {
      this.actual_completion = new Date().toISOString();
      this.status = 'completed';
    }
    
    this.addUpdate({
      type: 'progress',
      description: `Progress updated to ${percentage}%`,
      notes,
      timestamp: new Date().toISOString()
    });
    
    this.updated_at = new Date().toISOString();
  }

  /**
   * Add status update
   */
  addUpdate(update) {
    const newUpdate = {
      id: `update_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: update.type || 'general',
      description: update.description,
      notes: update.notes || '',
      author: update.author || 'system',
      timestamp: update.timestamp || new Date().toISOString()
    };
    
    this.updates.unshift(newUpdate); // Add to beginning
    this.updated_at = new Date().toISOString();
    return newUpdate;
  }

  /**
   * Add milestone
   */
  addMilestone(milestone) {
    const newMilestone = {
      id: `milestone_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: milestone.title,
      description: milestone.description,
      target_date: milestone.target_date,
      completion_date: milestone.completion_date,
      status: milestone.status || 'pending',
      created_at: new Date().toISOString()
    };
    
    this.milestones.push(newMilestone);
    this.updated_at = new Date().toISOString();
    return newMilestone;
  }

  /**
   * Get days until target completion
   */
  getDaysToCompletion() {
    if (!this.target_completion) return null;
    const target = new Date(this.target_completion);
    const now = new Date();
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  }

  /**
   * Check if initiative is overdue
   */
  isOverdue() {
    if (!this.target_completion || this.status === 'completed') return false;
    return new Date() > new Date(this.target_completion);
  }

  /**
   * Get ROI
   */
  getROI() {
    if (!this.budget_allocated || this.budget_allocated === 0) return 0;
    return ((this.realized_value - this.budget_allocated) / this.budget_allocated) * 100;
  }

  /**
   * Get budget utilization
   */
  getBudgetUtilization() {
    if (!this.budget_allocated || this.budget_allocated === 0) return 0;
    return (this.budget_spent / this.budget_allocated) * 100;
  }
}

/**
 * Value Creation Opportunity Class
 * Identifies and tracks value creation opportunities across portfolio
 */
export class ValueCreationOpportunity {
  constructor(data = {}) {
    this.id = data.id || `vco_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.title = data.title || '';
    this.description = data.description || '';
    this.category = data.category || 'operational';
    this.priority = data.priority || 'medium';
    
    // Scope
    this.portfolio_company_id = data.portfolio_company_id;
    this.affected_areas = data.affected_areas || [];
    this.implementation_complexity = data.implementation_complexity || 'medium';
    
    // Value potential
    this.estimated_value = data.estimated_value || 0;
    this.confidence_level = data.confidence_level || 'medium';
    this.value_type = data.value_type || 'cost_savings'; // cost_savings, revenue_growth, multiple_expansion
    this.payback_period = data.payback_period || 12; // months
    
    // Implementation
    this.status = data.status || 'identified';
    this.implementation_timeline = data.implementation_timeline || 90; // days
    this.resource_requirements = data.resource_requirements || [];
    this.success_factors = data.success_factors || [];
    this.risks = data.risks || [];
    
    // Tracking
    this.identified_date = data.identified_date || new Date().toISOString();
    this.implementation_start = data.implementation_start;
    this.expected_completion = data.expected_completion;
    this.actual_completion = data.actual_completion;
    this.realized_value = data.realized_value || 0;
    
    // Timestamps
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  /**
   * Start implementation
   */
  startImplementation() {
    this.status = 'in_progress';
    this.implementation_start = new Date().toISOString();
    
    // Calculate expected completion
    const startDate = new Date();
    const completionDate = new Date(startDate.getTime() + this.implementation_timeline * 24 * 60 * 60 * 1000);
    this.expected_completion = completionDate.toISOString();
    
    this.updated_at = new Date().toISOString();
  }

  /**
   * Complete implementation
   */
  completeImplementation(realizedValue = 0) {
    this.status = 'completed';
    this.actual_completion = new Date().toISOString();
    this.realized_value = realizedValue;
    this.updated_at = new Date().toISOString();
  }

  /**
   * Get implementation progress
   */
  getImplementationProgress() {
    if (this.status === 'identified') return 0;
    if (this.status === 'completed') return 100;
    
    if (!this.implementation_start || !this.expected_completion) return 0;
    
    const start = new Date(this.implementation_start);
    const expected = new Date(this.expected_completion);
    const now = new Date();
    
    const totalDuration = expected - start;
    const elapsed = now - start;
    
    return Math.max(0, Math.min(100, Math.round((elapsed / totalDuration) * 100)));
  }

  /**
   * Get value realization percentage
   */
  getValueRealization() {
    if (!this.estimated_value || this.estimated_value === 0) return 0;
    return (this.realized_value / this.estimated_value) * 100;
  }

  /**
   * Check if implementation is overdue
   */
  isOverdue() {
    if (this.status !== 'in_progress' || !this.expected_completion) return false;
    return new Date() > new Date(this.expected_completion);
  }
}
