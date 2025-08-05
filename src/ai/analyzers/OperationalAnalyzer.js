/**
 * Operational Analyzer
 * Provides operational analysis capabilities for deal intelligence
 */

export class OperationalAnalyzer {
  constructor(config = {}) {
    this.config = {
      enableProcessAnalysis: true,
      efficiencyThreshold: 0.7,
      ...config
    };
  }

  /**
   * Analyze operational aspects of a deal
   * @param {Object} data - Operational data to analyze
   * @returns {Promise<Object>} Analysis results
   */
  async analyze(data) {
    try {
      const efficiency = this.analyzeEfficiency(data);
      const scalability = this.analyzeScalability(data);
      const riskFactors = this.identifyRisks(data);
      const teamAnalysis = this.analyzeTeam(data);

      return {
        score: this.calculateOperationalScore(efficiency, scalability, teamAnalysis),
        efficiency,
        scalability,
        risks: riskFactors,
        team: teamAnalysis,
        recommendations: this.generateRecommendations(efficiency, scalability, riskFactors),
        confidence: this.calculateConfidence(data),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Operational analysis failed:', error);
      return {
        score: 0.5,
        efficiency: { overall: 0.5 },
        scalability: { potential: 0.5 },
        risks: [],
        team: { strength: 0.5 },
        recommendations: [],
        confidence: 0.1,
        error: error.message
      };
    }
  }

  /**
   * Analyze operational efficiency
   * @param {Object} data - Operational data
   * @returns {Object} Efficiency analysis
   */
  analyzeEfficiency(data) {
    const processes = data.processes || {};
    const productivity = data.productivity || {};
    const automation = data.automationLevel || 0.3;

    return {
      overall: this.calculateOverallEfficiency(processes, productivity, automation),
      processEfficiency: this.analyzeProcesses(processes),
      resourceUtilization: this.analyzeResourceUtilization(data),
      automationLevel: automation,
      qualityMetrics: this.analyzeQuality(data),
      costEfficiency: this.analyzeCostEfficiency(data)
    };
  }

  /**
   * Analyze scalability potential
   * @param {Object} data - Scalability data
   * @returns {Object} Scalability analysis
   */
  analyzeScalability(data) {
    const infrastructure = data.infrastructure || {};
    const systemCapacity = data.systemCapacity || 0.5;
    const growthConstraints = data.constraints || [];

    return {
      potential: this.calculateScalabilityPotential(infrastructure, systemCapacity, growthConstraints),
      infrastructureReadiness: this.assessInfrastructure(infrastructure),
      systemCapacity,
      constraints: growthConstraints,
      scalabilityFactors: this.identifyScalabilityFactors(data),
      growthProjections: this.projectGrowthCapacity(data)
    };
  }

  /**
   * Identify operational risks
   * @param {Object} data - Operational data
   * @returns {Array} Identified risks
   */
  identifyRisks(data) {
    const risks = [];

    // Single points of failure
    if (data.keyDependencies && data.keyDependencies.length > 0) {
      risks.push({
        type: 'dependency',
        severity: 'high',
        description: 'Key operational dependencies identified',
        factors: data.keyDependencies
      });
    }

    // Resource constraints
    if (data.resourceUtilization > 0.9) {
      risks.push({
        type: 'capacity',
        severity: 'medium',
        description: 'High resource utilization may limit growth',
        impact: 'scalability'
      });
    }

    // Technical debt
    if (data.technicalDebt && data.technicalDebt.level === 'high') {
      risks.push({
        type: 'technical',
        severity: 'medium',
        description: 'High technical debt may impede innovation',
        impact: 'efficiency'
      });
    }

    // Regulatory compliance
    if (data.complianceGaps && data.complianceGaps.length > 0) {
      risks.push({
        type: 'compliance',
        severity: 'high',
        description: 'Compliance gaps identified',
        gaps: data.complianceGaps
      });
    }

    return risks;
  }

  /**
   * Analyze team capabilities
   * @param {Object} data - Team data
   * @returns {Object} Team analysis
   */
  analyzeTeam(data) {
    const team = data.team || {};
    const leadership = data.leadership || {};

    return {
      strength: this.calculateTeamStrength(team, leadership),
      size: team.size || 0,
      experience: this.analyzeExperience(team),
      skillGaps: this.identifySkillGaps(team),
      leadershipQuality: this.assessLeadership(leadership),
      retention: team.retentionRate || 0.8,
      culture: this.assessCulture(team)
    };
  }

  /**
   * Calculate overall efficiency score
   * @param {Object} processes - Process data
   * @param {Object} productivity - Productivity metrics
   * @param {number} automation - Automation level
   * @returns {number} Efficiency score (0-1)
   */
  calculateOverallEfficiency(processes, productivity, automation) {
    const processScore = this.scoreProcesses(processes);
    const productivityScore = this.scoreProductivity(productivity);
    const automationScore = automation;

    return (processScore * 0.4 + productivityScore * 0.4 + automationScore * 0.2);
  }

  /**
   * Calculate scalability potential
   * @param {Object} infrastructure - Infrastructure data
   * @param {number} systemCapacity - Current system capacity
   * @param {Array} constraints - Growth constraints
   * @returns {number} Scalability score (0-1)
   */
  calculateScalabilityPotential(infrastructure, systemCapacity, constraints) {
    let scalabilityScore = systemCapacity;

    // Reduce score based on constraints
    const constraintPenalty = constraints.length * 0.1;
    scalabilityScore -= constraintPenalty;

    // Infrastructure readiness
    const infraScore = this.assessInfrastructure(infrastructure);
    scalabilityScore = (scalabilityScore + infraScore) / 2;

    return Math.max(0, Math.min(1, scalabilityScore));
  }

  /**
   * Calculate operational score
   * @param {Object} efficiency - Efficiency analysis
   * @param {Object} scalability - Scalability analysis
   * @param {Object} team - Team analysis
   * @returns {number} Overall operational score (0-1)
   */
  calculateOperationalScore(efficiency, scalability, team) {
    const weights = {
      efficiency: 0.4,
      scalability: 0.3,
      team: 0.3
    };

    return (
      efficiency.overall * weights.efficiency +
      scalability.potential * weights.scalability +
      team.strength * weights.team
    );
  }

  /**
   * Generate operational recommendations
   * @param {Object} efficiency - Efficiency analysis
   * @param {Object} scalability - Scalability analysis
   * @param {Array} risks - Identified risks
   * @returns {Array} List of recommendations
   */
  generateRecommendations(efficiency, scalability, risks) {
    const recommendations = [];

    if (efficiency.overall < this.config.efficiencyThreshold) {
      recommendations.push({
        type: 'efficiency',
        priority: 'high',
        message: 'Operational efficiency below optimal levels',
        action: 'Implement process optimization and automation initiatives'
      });
    }

    if (scalability.potential < 0.6) {
      recommendations.push({
        type: 'scalability',
        priority: 'medium',
        message: 'Limited scalability potential identified',
        action: 'Address infrastructure and process constraints'
      });
    }

    const highRisks = risks.filter(r => r.severity === 'high');
    if (highRisks.length > 0) {
      recommendations.push({
        type: 'risk',
        priority: 'high',
        message: `${highRisks.length} high-severity operational risks identified`,
        action: 'Develop risk mitigation strategies immediately'
      });
    }

    return recommendations;
  }

  /**
   * Calculate confidence in operational analysis
   * @param {Object} data - Input data
   * @returns {number} Confidence score (0-1)
   */
  calculateConfidence(data) {
    let confidence = 0.5;

    // Data completeness
    const requiredFields = ['processes', 'team', 'infrastructure'];
    const completedFields = requiredFields.filter(field => data[field] !== undefined).length;
    confidence += (completedFields / requiredFields.length) * 0.3;

    // Historical performance data
    if (data.performanceHistory && data.performanceHistory.length > 2) {
      confidence += 0.2;
    }

    return Math.min(1, confidence);
  }

  /**
   * Score process efficiency
   * @param {Object} processes - Process data
   * @returns {number} Process score (0-1)
   */
  scoreProcesses(processes) {
    if (!processes || Object.keys(processes).length === 0) return 0.5;

    const processScores = Object.values(processes).map(process => {
      return process.efficiency || 0.5;
    });

    return processScores.reduce((sum, score) => sum + score, 0) / processScores.length;
  }

  /**
   * Score productivity metrics
   * @param {Object} productivity - Productivity data
   * @returns {number} Productivity score (0-1)
   */
  scoreProductivity(productivity) {
    if (!productivity || Object.keys(productivity).length === 0) return 0.5;

    const metrics = [
      productivity.outputPerHour || 0.5,
      productivity.qualityScore || 0.5,
      productivity.customerSatisfaction || 0.5
    ];

    return metrics.reduce((sum, metric) => sum + metric, 0) / metrics.length;
  }

  /**
   * Assess infrastructure readiness
   * @param {Object} infrastructure - Infrastructure data
   * @returns {number} Infrastructure score (0-1)
   */
  assessInfrastructure(infrastructure) {
    if (!infrastructure) return 0.5;

    const factors = [
      infrastructure.cloudReadiness || 0.5,
      infrastructure.scalability || 0.5,
      infrastructure.reliability || 0.5,
      infrastructure.security || 0.5
    ];

    return factors.reduce((sum, factor) => sum + factor, 0) / factors.length;
  }

  /**
   * Calculate team strength
   * @param {Object} team - Team data
   * @param {Object} leadership - Leadership data
   * @returns {number} Team strength score (0-1)
   */
  calculateTeamStrength(team, leadership) {
    const factors = [
      this.analyzeExperience(team),
      this.assessLeadership(leadership),
      team.retentionRate || 0.8,
      this.assessCulture(team)
    ];

    return factors.reduce((sum, factor) => sum + factor, 0) / factors.length;
  }

  /**
   * Analyze team experience
   * @param {Object} team - Team data
   * @returns {number} Experience score (0-1)
   */
  analyzeExperience(team) {
    if (!team.members) return 0.5;

    const avgExperience = team.members.reduce((sum, member) => {
      return sum + (member.experience || 2);
    }, 0) / team.members.length;

    return Math.min(1, avgExperience / 10); // Normalize to 10 years max
  }

  /**
   * Assess leadership quality
   * @param {Object} leadership - Leadership data
   * @returns {number} Leadership score (0-1)
   */
  assessLeadership(leadership) {
    if (!leadership) return 0.5;

    const factors = [
      leadership.experience || 0.5,
      leadership.vision || 0.5,
      leadership.execution || 0.5,
      leadership.teamBuilding || 0.5
    ];

    return factors.reduce((sum, factor) => sum + factor, 0) / factors.length;
  }

  /**
   * Assess team culture
   * @param {Object} team - Team data
   * @returns {number} Culture score (0-1)
   */
  assessCulture(team) {
    if (!team.culture) return 0.5;

    const factors = [
      team.culture.collaboration || 0.5,
      team.culture.innovation || 0.5,
      team.culture.adaptability || 0.5,
      team.culture.accountability || 0.5
    ];

    return factors.reduce((sum, factor) => sum + factor, 0) / factors.length;
  }

  /**
   * Identify skill gaps in the team
   * @param {Object} team - Team data
   * @returns {Array} Identified skill gaps
   */
  identifySkillGaps(team) {
    const gaps = [];

    if (!team.skills) return gaps;

    const requiredSkills = ['technical', 'leadership', 'domain_expertise', 'communication'];
    
    requiredSkills.forEach(skill => {
      const skillLevel = team.skills[skill] || 0;
      if (skillLevel < 0.6) {
        gaps.push({
          skill,
          currentLevel: skillLevel,
          requiredLevel: 0.8,
          priority: skillLevel < 0.3 ? 'high' : 'medium'
        });
      }
    });

    return gaps;
  }

  /**
   * Identify factors affecting scalability
   * @param {Object} data - Operational data
   * @returns {Array} Scalability factors
   */
  identifyScalabilityFactors(data) {
    const factors = [];

    // Process automation
    if (data.automationLevel < 0.5) {
      factors.push({
        factor: 'automation',
        impact: 'high',
        description: 'Low automation levels may limit scalability'
      });
    }

    // System architecture
    if (data.architecture && data.architecture.monolithic) {
      factors.push({
        factor: 'architecture',
        impact: 'medium',
        description: 'Monolithic architecture may constrain scaling'
      });
    }

    return factors;
  }

  /**
   * Project growth capacity
   * @param {Object} data - Operational data
   * @returns {Object} Growth projections
   */
  projectGrowthCapacity(data) {
    const currentCapacity = data.currentCapacity || 100;
    const utilizationRate = data.resourceUtilization || 0.7;
    
    return {
      currentUtilization: utilizationRate,
      headroomCapacity: currentCapacity * (1 - utilizationRate),
      projectedGrowth: this.calculateGrowthProjection(data),
      bottlenecks: this.identifyBottlenecks(data)
    };
  }

  /**
   * Calculate growth projection
   * @param {Object} data - Operational data
   * @returns {Object} Growth projection
   */
  calculateGrowthProjection(data) {
    const baseGrowth = data.historicalGrowth || 0.2;
    const scalabilityMultiplier = data.scalabilityScore || 0.5;
    
    return {
      conservative: baseGrowth * 0.5,
      realistic: baseGrowth * scalabilityMultiplier,
      optimistic: baseGrowth * scalabilityMultiplier * 1.5
    };
  }

  /**
   * Identify operational bottlenecks
   * @param {Object} data - Operational data
   * @returns {Array} Identified bottlenecks
   */
  identifyBottlenecks(data) {
    const bottlenecks = [];

    if (data.resourceConstraints) {
      data.resourceConstraints.forEach(constraint => {
        bottlenecks.push({
          type: 'resource',
          description: constraint.description,
          severity: constraint.severity || 'medium'
        });
      });
    }

    return bottlenecks;
  }

  /**
   * Analyze resource utilization
   * @param {Object} data - Resource data
   * @returns {Object} Resource utilization analysis
   */
  analyzeResourceUtilization(data) {
    return {
      overall: data.resourceUtilization || 0.7,
      human: data.humanResourceUtilization || 0.8,
      technical: data.technicalResourceUtilization || 0.6,
      financial: data.financialResourceUtilization || 0.7
    };
  }

  /**
   * Analyze quality metrics
   * @param {Object} data - Quality data
   * @returns {Object} Quality analysis
   */
  analyzeQuality(data) {
    const quality = data.quality || {};
    
    return {
      overall: quality.overall || 0.7,
      defectRate: quality.defectRate || 0.02,
      customerSatisfaction: quality.customerSatisfaction || 0.8,
      processCompliance: quality.processCompliance || 0.9
    };
  }

  /**
   * Analyze cost efficiency
   * @param {Object} data - Cost data
   * @returns {Object} Cost efficiency analysis
   */
  analyzeCostEfficiency(data) {
    const costs = data.costs || {};
    
    return {
      overall: costs.efficiency || 0.7,
      costPerUnit: costs.perUnit || 0,
      operatingMargin: costs.operatingMargin || 0.15,
      costTrend: costs.trend || 'stable'
    };
  }
}
