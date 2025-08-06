/**
 * MadLab Medispa Regulatory Compliance Service
 * Phase 3: Comprehensive regulatory compliance and risk management
 * Created: 2025-08-05
 */

import { supabase } from '../../utils/supabase';

export class MedispaRegulatoryCompliance {
  constructor() {
    this.stateRegulations = this.initializeStateRegulations();
    this.complianceCache = new Map();
    this.cacheTimeout = 30 * 60 * 1000; // 30 minutes
    this.alertThresholds = {
      license_expiry_days: 90,
      inspection_overdue_days: 365,
      insurance_expiry_days: 60
    };
  }

  /**
   * Get comprehensive compliance status for a medispa company
   * @param {string} companyId - Medispa company ID
   * @returns {Promise<Object>} Compliance status and recommendations
   */
  async getComplianceStatus(companyId) {
    try {
      const cacheKey = `compliance_${companyId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Fetch compliance data from database
      const { data: complianceData, error } = await supabase
        .from('medispa_compliance')
        .select('*')
        .eq('company_id', companyId);

      if (error) throw error;

      // Get company location data
      const { data: companyData, error: companyError } = await supabase
        .from('medispa_companies')
        .select('*, medispa_market_data(*)')
        .eq('id', companyId)
        .single();

      if (companyError) throw companyError;

      const result = await this.analyzeComplianceStatus(complianceData, companyData);
      this.setCachedData(cacheKey, result);
      
      return result;
    } catch (error) {
      console.error('Compliance status check failed:', error);
      throw new Error(`Compliance analysis failed: ${error.message}`);
    }
  }

  /**
   * Analyze compliance status across all locations
   * @private
   */
  async analyzeComplianceStatus(complianceData, companyData) {
    const locations = complianceData || [];
    const overallStatus = {
      companyId: companyData.id,
      companyName: companyData.name || 'Unknown',
      totalLocations: locations.length,
      compliantLocations: 0,
      criticalIssues: [],
      warnings: [],
      recommendations: [],
      overallScore: 0,
      locationDetails: [],
      riskLevel: 'Low',
      lastUpdated: new Date().toISOString()
    };

    for (const location of locations) {
      const locationAnalysis = await this.analyzeLocationCompliance(location, companyData);
      overallStatus.locationDetails.push(locationAnalysis);
      
      if (locationAnalysis.status === 'compliant') {
        overallStatus.compliantLocations++;
      }
      
      overallStatus.criticalIssues.push(...locationAnalysis.criticalIssues);
      overallStatus.warnings.push(...locationAnalysis.warnings);
    }

    // Calculate overall compliance score
    overallStatus.overallScore = this.calculateComplianceScore(overallStatus);
    overallStatus.riskLevel = this.assessRiskLevel(overallStatus);
    overallStatus.recommendations = this.generateComplianceRecommendations(overallStatus);

    return overallStatus;
  }

  /**
   * Analyze compliance for a specific location
   * @private
   */
  async analyzeLocationCompliance(location, companyData) {
    const issues = [];
    const warnings = [];
    const state = location.state;
    const stateRegs = this.stateRegulations[state] || this.stateRegulations.default;

    // Check medical director requirements
    if (stateRegs.medicalDirectorRequired && !location.medical_director_name) {
      issues.push({
        type: 'critical',
        category: 'medical_director',
        message: `${state} requires a medical director`,
        location: location.location_id,
        remediation: 'Appoint qualified medical director'
      });
    }

    // Check license expiry
    if (location.license_expiry_date) {
      const daysToExpiry = this.getDaysUntilDate(location.license_expiry_date);
      if (daysToExpiry < 0) {
        issues.push({
          type: 'critical',
          category: 'license_expired',
          message: `Medical director license expired ${Math.abs(daysToExpiry)} days ago`,
          location: location.location_id,
          remediation: 'Renew medical director license immediately'
        });
      } else if (daysToExpiry < this.alertThresholds.license_expiry_days) {
        warnings.push({
          type: 'warning',
          category: 'license_expiring',
          message: `Medical director license expires in ${daysToExpiry} days`,
          location: location.location_id,
          remediation: 'Schedule license renewal'
        });
      }
    }

    // Check inspection status
    if (location.last_inspection_date) {
      const daysSinceInspection = this.getDaysSinceDate(location.last_inspection_date);
      if (daysSinceInspection > this.alertThresholds.inspection_overdue_days) {
        warnings.push({
          type: 'warning',
          category: 'inspection_overdue',
          message: `Last inspection was ${daysSinceInspection} days ago`,
          location: location.location_id,
          remediation: 'Schedule facility inspection'
        });
      }
    }

    // Check insurance coverage
    if (location.malpractice_insurance_expiry) {
      const daysToExpiry = this.getDaysUntilDate(location.malpractice_insurance_expiry);
      if (daysToExpiry < 0) {
        issues.push({
          type: 'critical',
          category: 'insurance_expired',
          message: `Malpractice insurance expired ${Math.abs(daysToExpiry)} days ago`,
          location: location.location_id,
          remediation: 'Renew malpractice insurance immediately'
        });
      } else if (daysToExpiry < this.alertThresholds.insurance_expiry_days) {
        warnings.push({
          type: 'warning',
          category: 'insurance_expiring',
          message: `Malpractice insurance expires in ${daysToExpiry} days`,
          location: location.location_id,
          remediation: 'Renew malpractice insurance'
        });
      }
    }

    // Check professional liability coverage adequacy
    const minimumCoverage = stateRegs.minimumLiability || 1000000;
    if (location.professional_liability_coverage < minimumCoverage) {
      warnings.push({
        type: 'warning',
        category: 'insufficient_coverage',
        message: `Professional liability coverage below recommended minimum`,
        location: location.location_id,
        remediation: `Increase coverage to at least $${minimumCoverage.toLocaleString()}`
      });
    }

    // Determine location status
    let status = 'compliant';
    if (issues.length > 0) {
      status = 'non_compliant';
    } else if (warnings.length > 0) {
      status = 'at_risk';
    }

    return {
      locationId: location.location_id,
      state: location.state,
      status,
      criticalIssues: issues,
      warnings,
      lastInspection: location.last_inspection_date,
      licenseExpiry: location.license_expiry_date,
      insuranceExpiry: location.malpractice_insurance_expiry,
      medicalDirector: location.medical_director_name,
      complianceScore: this.calculateLocationScore(issues, warnings)
    };
  }

  /**
   * Get state-specific regulatory requirements
   * @param {string} state - State abbreviation
   * @returns {Promise<Object>} State regulatory requirements
   */
  async getStateRequirements(state) {
    try {
      const stateRegs = this.stateRegulations[state] || this.stateRegulations.default;
      
      return {
        state,
        medicalDirectorRequired: stateRegs.medicalDirectorRequired,
        minimumLiability: stateRegs.minimumLiability,
        inspectionFrequency: stateRegs.inspectionFrequency,
        specialRequirements: stateRegs.specialRequirements || [],
        restrictedTreatments: stateRegs.restrictedTreatments || [],
        advertisingRestrictions: stateRegs.advertisingRestrictions || [],
        staffRequirements: stateRegs.staffRequirements || {},
        facilityRequirements: stateRegs.facilityRequirements || {},
        lastUpdated: stateRegs.lastUpdated || new Date().toISOString()
      };
    } catch (error) {
      console.error('State requirements lookup failed:', error);
      throw new Error(`State requirements lookup failed: ${error.message}`);
    }
  }

  /**
   * Generate compliance report for investment committee
   * @param {string} companyId - Medispa company ID
   * @returns {Promise<Object>} Comprehensive compliance report
   */
  async generateComplianceReport(companyId) {
    try {
      const complianceStatus = await this.getComplianceStatus(companyId);
      const riskAssessment = await this.assessComplianceRisk(complianceStatus);
      const mitigationPlan = this.generateMitigationPlan(complianceStatus);

      return {
        executiveSummary: {
          overallRisk: riskAssessment.overallRisk,
          criticalIssues: complianceStatus.criticalIssues.length,
          compliantLocations: complianceStatus.compliantLocations,
          totalLocations: complianceStatus.totalLocations,
          complianceScore: complianceStatus.overallScore
        },
        detailedFindings: complianceStatus,
        riskAssessment,
        mitigationPlan,
        recommendations: complianceStatus.recommendations,
        costEstimate: this.estimateComplianceCosts(complianceStatus, mitigationPlan),
        timeline: this.generateComplianceTimeline(mitigationPlan),
        reportGenerated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Compliance report generation failed:', error);
      throw new Error(`Compliance report generation failed: ${error.message}`);
    }
  }

  /**
   * Monitor ongoing compliance and send alerts
   * @param {string} companyId - Medispa company ID
   * @returns {Promise<Array>} Active compliance alerts
   */
  async monitorCompliance(companyId) {
    try {
      const complianceStatus = await this.getComplianceStatus(companyId);
      const alerts = [];

      // Generate alerts for critical issues
      complianceStatus.criticalIssues.forEach(issue => {
        alerts.push({
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'critical',
          priority: 'high',
          category: issue.category,
          message: issue.message,
          location: issue.location,
          remediation: issue.remediation,
          dueDate: this.calculateDueDate(issue.category),
          created: new Date().toISOString()
        });
      });

      // Generate alerts for warnings
      complianceStatus.warnings.forEach(warning => {
        alerts.push({
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: 'warning',
          priority: 'medium',
          category: warning.category,
          message: warning.message,
          location: warning.location,
          remediation: warning.remediation,
          dueDate: this.calculateDueDate(warning.category),
          created: new Date().toISOString()
        });
      });

      return alerts;
    } catch (error) {
      console.error('Compliance monitoring failed:', error);
      throw new Error(`Compliance monitoring failed: ${error.message}`);
    }
  }

  // Private helper methods

  /**
   * Initialize state-specific regulations
   * @private
   */
  initializeStateRegulations() {
    return {
      // California - Strict regulations
      CA: {
        medicalDirectorRequired: true,
        minimumLiability: 3000000,
        inspectionFrequency: 'annual',
        specialRequirements: [
          'Medical director must be present during procedures',
          'Specific training requirements for laser operators',
          'Patient consent form requirements'
        ],
        restrictedTreatments: ['Certain laser procedures', 'Injectable fillers by non-physicians'],
        advertisingRestrictions: ['Before/after photo restrictions', 'Medical claims limitations'],
        lastUpdated: '2024-07-01'
      },
      
      // Texas - Moderate regulations
      TX: {
        medicalDirectorRequired: true,
        minimumLiability: 1000000,
        inspectionFrequency: 'biennial',
        specialRequirements: [
          'Medical director oversight required',
          'Facility licensing required',
          'Equipment certification required'
        ],
        restrictedTreatments: ['Class IV laser procedures by non-physicians'],
        advertisingRestrictions: ['Medical supervision disclosure required'],
        lastUpdated: '2024-09-01'
      },

      // Florida - Growing market with evolving regulations
      FL: {
        medicalDirectorRequired: true,
        minimumLiability: 1000000,
        inspectionFrequency: 'biennial',
        specialRequirements: [
          'Medical director on-site requirements',
          'Patient safety protocols',
          'Emergency response procedures'
        ],
        restrictedTreatments: ['Certain injectable procedures'],
        advertisingRestrictions: ['Medical claims substantiation required'],
        lastUpdated: '2024-06-15'
      },

      // New York - Strict oversight
      NY: {
        medicalDirectorRequired: true,
        minimumLiability: 2000000,
        inspectionFrequency: 'annual',
        specialRequirements: [
          'Physician oversight for all procedures',
          'Infection control protocols',
          'Patient record requirements'
        ],
        restrictedTreatments: ['Non-physician injectable restrictions', 'Laser procedure limitations'],
        advertisingRestrictions: ['Medical advertising oversight', 'Before/after photo requirements'],
        lastUpdated: '2024-08-01'
      },

      // Default for states not specifically listed
      default: {
        medicalDirectorRequired: true,
        minimumLiability: 1000000,
        inspectionFrequency: 'biennial',
        specialRequirements: ['Basic medical oversight'],
        restrictedTreatments: [],
        advertisingRestrictions: [],
        lastUpdated: '2024-01-01'
      }
    };
  }

  calculateComplianceScore(overallStatus) {
    let score = 100;
    
    // Deduct points for critical issues
    score -= overallStatus.criticalIssues.length * 20;
    
    // Deduct points for warnings
    score -= overallStatus.warnings.length * 5;
    
    // Adjust for compliance ratio
    const complianceRatio = overallStatus.compliantLocations / overallStatus.totalLocations;
    score *= complianceRatio;
    
    return Math.max(Math.round(score), 0);
  }

  calculateLocationScore(issues, warnings) {
    let score = 100;
    score -= issues.length * 25;
    score -= warnings.length * 10;
    return Math.max(score, 0);
  }

  assessRiskLevel(overallStatus) {
    if (overallStatus.criticalIssues.length > 0) return 'High';
    if (overallStatus.warnings.length > 3) return 'Medium';
    if (overallStatus.overallScore < 80) return 'Medium';
    return 'Low';
  }

  generateComplianceRecommendations(overallStatus) {
    const recommendations = [];
    
    if (overallStatus.criticalIssues.length > 0) {
      recommendations.push('Address all critical compliance issues immediately');
    }
    
    if (overallStatus.warnings.length > 2) {
      recommendations.push('Implement proactive compliance monitoring system');
    }
    
    if (overallStatus.overallScore < 90) {
      recommendations.push('Enhance compliance procedures and staff training');
    }
    
    const locationIssues = overallStatus.locationDetails.filter(loc => loc.status !== 'compliant');
    if (locationIssues.length > 0) {
      recommendations.push(`Focus on ${locationIssues.length} locations requiring compliance attention`);
    }
    
    return recommendations;
  }

  async assessComplianceRisk(complianceStatus) {
    const riskFactors = [];
    let riskScore = 0;

    // Critical issues add high risk
    complianceStatus.criticalIssues.forEach(issue => {
      riskScore += 25;
      riskFactors.push({
        factor: issue.category,
        impact: 'High',
        description: issue.message
      });
    });

    // Warnings add medium risk
    complianceStatus.warnings.forEach(warning => {
      riskScore += 10;
      riskFactors.push({
        factor: warning.category,
        impact: 'Medium',
        description: warning.message
      });
    });

    // Multi-state operations add complexity risk
    const states = [...new Set(complianceStatus.locationDetails.map(loc => loc.state))];
    if (states.length > 3) {
      riskScore += 15;
      riskFactors.push({
        factor: 'multi_state_complexity',
        impact: 'Medium',
        description: `Operations across ${states.length} states increases regulatory complexity`
      });
    }

    return {
      overallRisk: riskScore > 50 ? 'High' : riskScore > 25 ? 'Medium' : 'Low',
      riskScore: Math.min(riskScore, 100),
      riskFactors,
      mitigationPriority: riskScore > 50 ? 'Immediate' : riskScore > 25 ? 'High' : 'Standard'
    };
  }

  generateMitigationPlan(complianceStatus) {
    const mitigationActions = [];
    let estimatedCost = 0;
    let estimatedTimeframe = 0;

    // Address critical issues first
    complianceStatus.criticalIssues.forEach(issue => {
      const action = this.getMitigationAction(issue);
      mitigationActions.push(action);
      estimatedCost += action.estimatedCost;
      estimatedTimeframe = Math.max(estimatedTimeframe, action.timeframe);
    });

    // Address warnings
    complianceStatus.warnings.forEach(warning => {
      const action = this.getMitigationAction(warning);
      mitigationActions.push(action);
      estimatedCost += action.estimatedCost;
      estimatedTimeframe = Math.max(estimatedTimeframe, action.timeframe);
    });

    return {
      actions: mitigationActions,
      totalEstimatedCost: estimatedCost,
      estimatedTimeframe: `${estimatedTimeframe} days`,
      priority: complianceStatus.criticalIssues.length > 0 ? 'Immediate' : 'High'
    };
  }

  getMitigationAction(issue) {
    const actionMap = {
      medical_director: {
        action: 'Recruit and appoint qualified medical director',
        estimatedCost: 50000,
        timeframe: 30,
        priority: 'Critical'
      },
      license_expired: {
        action: 'Renew expired medical license',
        estimatedCost: 2000,
        timeframe: 14,
        priority: 'Critical'
      },
      insurance_expired: {
        action: 'Renew malpractice insurance coverage',
        estimatedCost: 15000,
        timeframe: 7,
        priority: 'Critical'
      },
      license_expiring: {
        action: 'Schedule license renewal process',
        estimatedCost: 1500,
        timeframe: 30,
        priority: 'High'
      },
      insurance_expiring: {
        action: 'Renew insurance before expiration',
        estimatedCost: 12000,
        timeframe: 14,
        priority: 'High'
      },
      inspection_overdue: {
        action: 'Schedule facility inspection',
        estimatedCost: 3000,
        timeframe: 21,
        priority: 'Medium'
      },
      insufficient_coverage: {
        action: 'Increase professional liability coverage',
        estimatedCost: 8000,
        timeframe: 14,
        priority: 'Medium'
      }
    };

    return actionMap[issue.category] || {
      action: 'Address compliance issue',
      estimatedCost: 5000,
      timeframe: 30,
      priority: 'Medium'
    };
  }

  estimateComplianceCosts(complianceStatus, mitigationPlan) {
    const oneTimeCosts = mitigationPlan.totalEstimatedCost;
    const annualCosts = this.calculateAnnualComplianceCosts(complianceStatus);
    
    return {
      oneTimeCosts,
      annualCosts,
      totalFirstYear: oneTimeCosts + annualCosts,
      breakdown: {
        licenseRenewals: annualCosts * 0.2,
        insurancePremiums: annualCosts * 0.6,
        inspections: annualCosts * 0.1,
        training: annualCosts * 0.1
      }
    };
  }

  calculateAnnualComplianceCosts(complianceStatus) {
    const baseAnnualCost = 15000; // Base compliance cost per location
    return baseAnnualCost * complianceStatus.totalLocations;
  }

  generateComplianceTimeline(mitigationPlan) {
    const timeline = [];
    let currentDate = new Date();

    mitigationPlan.actions
      .sort((a, b) => a.priority === 'Critical' ? -1 : b.priority === 'Critical' ? 1 : 0)
      .forEach((action, index) => {
        const startDate = new Date(currentDate);
        const endDate = new Date(currentDate.getTime() + (action.timeframe * 24 * 60 * 60 * 1000));
        
        timeline.push({
          phase: index + 1,
          action: action.action,
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          priority: action.priority,
          cost: action.estimatedCost
        });

        currentDate = endDate;
      });

    return timeline;
  }

  calculateDueDate(category) {
    const dueDateMap = {
      license_expired: 0, // Immediate
      insurance_expired: 0, // Immediate
      medical_director: 30, // 30 days
      license_expiring: 60, // 60 days
      insurance_expiring: 30, // 30 days
      inspection_overdue: 45, // 45 days
      insufficient_coverage: 30 // 30 days
    };

    const daysToAdd = dueDateMap[category] || 30;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + daysToAdd);
    return dueDate.toISOString();
  }

  // Utility methods
  getDaysUntilDate(dateString) {
    const targetDate = new Date(dateString);
    const today = new Date();
    const diffTime = targetDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  getDaysSinceDate(dateString) {
    const targetDate = new Date(dateString);
    const today = new Date();
    const diffTime = today - targetDate;
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  // Cache management
  getCachedData(key) {
    const cached = this.complianceCache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  setCachedData(key, data) {
    this.complianceCache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  clearCache() {
    this.complianceCache.clear();
  }
}

export default MedispaRegulatoryCompliance;