/**
 * Legal Analyzer
 * Provides legal analysis capabilities for deal intelligence
 */

export class LegalAnalyzer {
  constructor(config = {}) {
    this.config = {
      enableComplianceCheck: true,
      riskTolerance: 0.3,
      ...config
    };
  }

  /**
   * Analyze legal aspects of a deal
   * @param {Object} data - Legal data to analyze
   * @returns {Promise<Object>} Analysis results
   */
  async analyze(data) {
    try {
      const compliance = this.analyzeCompliance(data);
      const intellectualProperty = this.analyzeIP(data);
      const contractualRisks = this.analyzeContracts(data);
      const regulatoryRisks = this.analyzeRegulatory(data);

      return {
        score: this.calculateLegalScore(compliance, intellectualProperty, contractualRisks, regulatoryRisks),
        compliance,
        intellectualProperty,
        contractualRisks,
        regulatoryRisks,
        recommendations: this.generateRecommendations(compliance, contractualRisks, regulatoryRisks),
        confidence: this.calculateConfidence(data),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Legal analysis failed:', error);
      return {
        score: 0.5,
        compliance: { overall: 0.5 },
        intellectualProperty: { strength: 0.5 },
        contractualRisks: [],
        regulatoryRisks: [],
        recommendations: [],
        confidence: 0.1,
        error: error.message
      };
    }
  }

  /**
   * Analyze compliance status
   * @param {Object} data - Compliance data
   * @returns {Object} Compliance analysis
   */
  analyzeCompliance(data) {
    const regulations = data.applicableRegulations || [];
    const complianceStatus = data.complianceStatus || {};

    return {
      overall: this.calculateComplianceScore(complianceStatus),
      applicableRegulations: regulations,
      complianceGaps: this.identifyComplianceGaps(complianceStatus, regulations),
      auditHistory: data.auditHistory || [],
      certifications: data.certifications || [],
      lastAuditDate: data.lastAuditDate,
      nextAuditDue: data.nextAuditDue
    };
  }

  /**
   * Analyze intellectual property
   * @param {Object} data - IP data
   * @returns {Object} IP analysis
   */
  analyzeIP(data) {
    const patents = data.patents || [];
    const trademarks = data.trademarks || [];
    const copyrights = data.copyrights || [];
    const tradeSecrets = data.tradeSecrets || [];

    return {
      strength: this.calculateIPStrength(patents, trademarks, copyrights, tradeSecrets),
      patents: this.analyzePatents(patents),
      trademarks: this.analyzeTrademarks(trademarks),
      copyrights: this.analyzeCopyrights(copyrights),
      tradeSecrets: this.analyzeTradeSecrets(tradeSecrets),
      infringementRisks: this.assessInfringementRisks(data),
      competitiveAdvantage: this.assessIPAdvantage(patents, trademarks)
    };
  }

  /**
   * Analyze contractual risks
   * @param {Object} data - Contract data
   * @returns {Array} Contractual risks
   */
  analyzeContracts(data) {
    const contracts = data.contracts || [];
    const risks = [];

    contracts.forEach(contract => {
      const contractRisks = this.assessContractRisks(contract);
      risks.push(...contractRisks);
    });

    return {
      totalContracts: contracts.length,
      highRiskContracts: risks.filter(r => r.severity === 'high').length,
      risks: risks,
      keyTerms: this.analyzeKeyTerms(contracts),
      expirationSchedule: this.analyzeExpirations(contracts)
    };
  }

  /**
   * Analyze regulatory risks
   * @param {Object} data - Regulatory data
   * @returns {Array} Regulatory risks
   */
  analyzeRegulatory(data) {
    const regulations = data.applicableRegulations || [];
    const jurisdiction = data.jurisdiction || 'US';
    const industry = data.industry || 'general';

    return {
      applicableRegulations: regulations,
      jurisdictionRisks: this.assessJurisdictionRisks(jurisdiction),
      industrySpecificRisks: this.assessIndustryRisks(industry),
      changingRegulations: this.identifyRegulatoryChanges(data),
      complianceCosts: this.estimateComplianceCosts(regulations),
      enforcementRisks: this.assessEnforcementRisks(data)
    };
  }

  /**
   * Calculate overall compliance score
   * @param {Object} complianceStatus - Compliance status data
   * @returns {number} Compliance score (0-1)
   */
  calculateComplianceScore(complianceStatus) {
    if (!complianceStatus || Object.keys(complianceStatus).length === 0) {
      return 0.5; // Neutral score when no data
    }

    const compliantItems = Object.values(complianceStatus).filter(status => status === 'compliant').length;
    const totalItems = Object.keys(complianceStatus).length;

    return totalItems > 0 ? compliantItems / totalItems : 0.5;
  }

  /**
   * Identify compliance gaps
   * @param {Object} complianceStatus - Current compliance status
   * @param {Array} regulations - Applicable regulations
   * @returns {Array} Compliance gaps
   */
  identifyComplianceGaps(complianceStatus, regulations) {
    const gaps = [];

    regulations.forEach(regulation => {
      const status = complianceStatus[regulation.id] || 'unknown';
      if (status !== 'compliant') {
        gaps.push({
          regulation: regulation.name,
          regulationId: regulation.id,
          currentStatus: status,
          severity: regulation.severity || 'medium',
          remediation: regulation.remediation || 'Review and update compliance procedures'
        });
      }
    });

    return gaps;
  }

  /**
   * Calculate IP strength
   * @param {Array} patents - Patent portfolio
   * @param {Array} trademarks - Trademark portfolio
   * @param {Array} copyrights - Copyright portfolio
   * @param {Array} tradeSecrets - Trade secrets
   * @returns {number} IP strength score (0-1)
   */
  calculateIPStrength(patents, trademarks, copyrights, tradeSecrets) {
    const weights = {
      patents: 0.4,
      trademarks: 0.2,
      copyrights: 0.2,
      tradeSecrets: 0.2
    };

    const patentScore = this.scorePatentPortfolio(patents);
    const trademarkScore = this.scoreTrademarkPortfolio(trademarks);
    const copyrightScore = this.scoreCopyrightPortfolio(copyrights);
    const tradeSecretScore = this.scoreTradeSecrets(tradeSecrets);

    return (
      patentScore * weights.patents +
      trademarkScore * weights.trademarks +
      copyrightScore * weights.copyrights +
      tradeSecretScore * weights.tradeSecrets
    );
  }

  /**
   * Assess contract risks
   * @param {Object} contract - Individual contract
   * @returns {Array} Risks for this contract
   */
  assessContractRisks(contract) {
    const risks = [];

    // Expiration risks
    if (contract.expirationDate) {
      const daysToExpiry = this.calculateDaysToExpiry(contract.expirationDate);
      if (daysToExpiry < 90) {
        risks.push({
          type: 'expiration',
          severity: daysToExpiry < 30 ? 'high' : 'medium',
          description: `Contract expires in ${daysToExpiry} days`,
          contractId: contract.id
        });
      }
    }

    // Liability risks
    if (contract.liabilityTerms && contract.liabilityTerms.uncapped) {
      risks.push({
        type: 'liability',
        severity: 'high',
        description: 'Uncapped liability exposure',
        contractId: contract.id
      });
    }

    // Termination risks
    if (contract.terminationClause && contract.terminationClause.noticePeriod < 30) {
      risks.push({
        type: 'termination',
        severity: 'medium',
        description: 'Short termination notice period',
        contractId: contract.id
      });
    }

    return risks;
  }

  /**
   * Calculate legal score
   * @param {Object} compliance - Compliance analysis
   * @param {Object} intellectualProperty - IP analysis
   * @param {Object} contractualRisks - Contract risks
   * @param {Object} regulatoryRisks - Regulatory risks
   * @returns {number} Overall legal score (0-1)
   */
  calculateLegalScore(compliance, intellectualProperty, contractualRisks, regulatoryRisks) {
    const weights = {
      compliance: 0.3,
      ip: 0.25,
      contracts: 0.25,
      regulatory: 0.2
    };

    const complianceScore = compliance.overall;
    const ipScore = intellectualProperty.strength;
    const contractScore = this.calculateContractScore(contractualRisks);
    const regulatoryScore = this.calculateRegulatoryScore(regulatoryRisks);

    return (
      complianceScore * weights.compliance +
      ipScore * weights.ip +
      contractScore * weights.contracts +
      regulatoryScore * weights.regulatory
    );
  }

  /**
   * Generate legal recommendations
   * @param {Object} compliance - Compliance analysis
   * @param {Object} contractualRisks - Contract risks
   * @param {Object} regulatoryRisks - Regulatory risks
   * @returns {Array} List of recommendations
   */
  generateRecommendations(compliance, contractualRisks, regulatoryRisks) {
    const recommendations = [];

    // Compliance recommendations
    if (compliance.overall < 0.8) {
      recommendations.push({
        type: 'compliance',
        priority: 'high',
        message: 'Compliance gaps identified that require immediate attention',
        action: 'Review and remediate compliance gaps before proceeding'
      });
    }

    // Contract recommendations
    const highRiskContracts = contractualRisks.highRiskContracts;
    if (highRiskContracts > 0) {
      recommendations.push({
        type: 'contracts',
        priority: 'medium',
        message: `${highRiskContracts} high-risk contracts require review`,
        action: 'Conduct detailed contract review and renegotiation'
      });
    }

    // Regulatory recommendations
    if (regulatoryRisks.changingRegulations && regulatoryRisks.changingRegulations.length > 0) {
      recommendations.push({
        type: 'regulatory',
        priority: 'medium',
        message: 'Upcoming regulatory changes may impact operations',
        action: 'Develop compliance plan for new regulations'
      });
    }

    return recommendations;
  }

  /**
   * Calculate confidence in legal analysis
   * @param {Object} data - Input data
   * @returns {number} Confidence score (0-1)
   */
  calculateConfidence(data) {
    let confidence = 0.5;

    // Data completeness
    const requiredFields = ['complianceStatus', 'contracts', 'applicableRegulations'];
    const completedFields = requiredFields.filter(field => data[field] !== undefined).length;
    confidence += (completedFields / requiredFields.length) * 0.3;

    // Legal documentation completeness
    if (data.legalDocuments && data.legalDocuments.complete) {
      confidence += 0.2;
    }

    return Math.min(1, confidence);
  }

  // Helper methods for specific analyses

  scorePatentPortfolio(patents) {
    if (patents.length === 0) return 0.3;
    
    const activePatents = patents.filter(p => p.status === 'active').length;
    const strength = activePatents / Math.max(1, patents.length);
    
    // Bonus for high-value patents
    const valuablePatents = patents.filter(p => p.value === 'high').length;
    const valueBonus = valuablePatents * 0.1;
    
    return Math.min(1, strength + valueBonus);
  }

  scoreTrademarkPortfolio(trademarks) {
    if (trademarks.length === 0) return 0.4;
    
    const registeredMarks = trademarks.filter(t => t.status === 'registered').length;
    return Math.min(1, registeredMarks / Math.max(1, trademarks.length));
  }

  scoreCopyrightPortfolio(copyrights) {
    if (copyrights.length === 0) return 0.5;
    
    const protectedWorks = copyrights.filter(c => c.protected).length;
    return Math.min(1, protectedWorks / Math.max(1, copyrights.length));
  }

  scoreTradeSecrets(tradeSecrets) {
    if (tradeSecrets.length === 0) return 0.4;
    
    const protectedSecrets = tradeSecrets.filter(ts => ts.protection === 'adequate').length;
    return Math.min(1, protectedSecrets / Math.max(1, tradeSecrets.length));
  }

  calculateContractScore(contractualRisks) {
    const totalRisks = contractualRisks.risks.length;
    const highRisks = contractualRisks.risks.filter(r => r.severity === 'high').length;
    
    if (totalRisks === 0) return 0.8; // Good if no risks
    
    const riskScore = 1 - (highRisks * 0.3 + (totalRisks - highRisks) * 0.1);
    return Math.max(0, Math.min(1, riskScore));
  }

  calculateRegulatoryScore(regulatoryRisks) {
    let score = 0.8; // Base score
    
    // Reduce score for jurisdiction risks
    if (regulatoryRisks.jurisdictionRisks.high > 0) {
      score -= regulatoryRisks.jurisdictionRisks.high * 0.2;
    }
    
    // Reduce score for industry risks
    if (regulatoryRisks.industrySpecificRisks.high > 0) {
      score -= regulatoryRisks.industrySpecificRisks.high * 0.15;
    }
    
    return Math.max(0, Math.min(1, score));
  }

  calculateDaysToExpiry(expirationDate) {
    const now = new Date();
    const expiry = new Date(expirationDate);
    const diffTime = expiry - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Additional analysis methods (simplified implementations)

  analyzePatents(patents) {
    return {
      total: patents.length,
      active: patents.filter(p => p.status === 'active').length,
      pending: patents.filter(p => p.status === 'pending').length,
      strategicValue: patents.filter(p => p.value === 'high').length
    };
  }

  analyzeTrademarks(trademarks) {
    return {
      total: trademarks.length,
      registered: trademarks.filter(t => t.status === 'registered').length,
      pending: trademarks.filter(t => t.status === 'pending').length
    };
  }

  analyzeCopyrights(copyrights) {
    return {
      total: copyrights.length,
      protected: copyrights.filter(c => c.protected).length
    };
  }

  analyzeTradeSecrets(tradeSecrets) {
    return {
      total: tradeSecrets.length,
      protected: tradeSecrets.filter(ts => ts.protection === 'adequate').length
    };
  }

  assessInfringementRisks(data) {
    return data.infringementRisks || [];
  }

  assessIPAdvantage(patents, trademarks) {
    const patentAdvantage = patents.filter(p => p.competitiveAdvantage).length;
    const trademarkAdvantage = trademarks.filter(t => t.brandValue === 'high').length;
    
    return {
      patents: patentAdvantage,
      trademarks: trademarkAdvantage,
      overall: (patentAdvantage + trademarkAdvantage) > 0 ? 'significant' : 'limited'
    };
  }

  analyzeKeyTerms(contracts) {
    // Simplified implementation
    return {
      averageTermLength: 24, // months
      terminationNoticePeriod: 30, // days
      liabilityCapPresent: 0.7 // percentage of contracts with caps
    };
  }

  analyzeExpirations(contracts) {
    const now = new Date();
    const upcoming = contracts.filter(c => {
      if (!c.expirationDate) return false;
      const daysToExpiry = this.calculateDaysToExpiry(c.expirationDate);
      return daysToExpiry <= 180; // Next 6 months
    });
    
    return {
      total: contracts.length,
      expiringIn6Months: upcoming.length,
      expiringIn30Days: upcoming.filter(c => this.calculateDaysToExpiry(c.expirationDate) <= 30).length
    };
  }

  assessJurisdictionRisks(jurisdiction) {
    // Simplified risk assessment
    const riskLevels = {
      US: { low: 5, medium: 2, high: 1 },
      EU: { low: 4, medium: 3, high: 2 },
      APAC: { low: 3, medium: 4, high: 3 },
      other: { low: 2, medium: 5, high: 5 }
    };
    
    return riskLevels[jurisdiction] || riskLevels.other;
  }

  assessIndustryRisks(industry) {
    // Simplified industry risk assessment
    const industryRisks = {
      financial: { low: 2, medium: 3, high: 5 },
      healthcare: { low: 1, medium: 4, high: 5 },
      technology: { low: 4, medium: 4, high: 2 },
      general: { low: 5, medium: 3, high: 2 }
    };
    
    return industryRisks[industry] || industryRisks.general;
  }

  identifyRegulatoryChanges(data) {
    return data.upcomingRegulations || [];
  }

  estimateComplianceCosts(regulations) {
    // Simplified cost estimation
    return {
      initial: regulations.length * 10000, // $10k per regulation
      ongoing: regulations.length * 2000   // $2k per regulation annually
    };
  }

  assessEnforcementRisks(data) {
    return {
      level: data.enforcementHistory ? 'high' : 'medium',
      recentActions: data.recentEnforcement || 0,
      industryFocus: data.industryEnforcementFocus || false
    };
  }
}
