/**
 * Enterprise Checklist Intelligence Service (Strategic Evolution)
 * AI-powered checklist system with multi-tenant architecture, strategic taxonomy integration,
 * and enterprise-grade personalization for M&A professionals.
 *
 * Strategic Capabilities:
 * - Intelligent checklist generation based on deal patterns and user behavior
 * - Real-time risk assessment with predictive analytics
 * - Multi-tenant enterprise architecture with role-based access
 * - Strategic taxonomy alignment for consistent evaluation frameworks
 * - Advanced personalization and workflow optimization
 *
 * Core API:
 * - getTemplates(tenantId?, userProfile?): Promise<ChecklistTemplate[]>
 * - getInstance(tenantId, entityType, entityId, options?): Promise<ChecklistInstance | null>
 * - saveInstance(instance, context?): Promise<ChecklistInstance>
 * - generateIntelligentChecklist(dealData, userContext): Promise<ChecklistTemplate>
 * - assessStrategicRisk(instance, marketContext): Promise<RiskAssessment>
 *
 * Enhanced Types:
 * ChecklistTemplate = {
 *   id: string,
 *   name: string,
 *   category: 'financial' | 'market' | 'legal' | 'operational',
 *   version: string,
 *   items: Array<ChecklistItem>,
 *   metadata: TemplateMetadata,
 *   intelligence: IntelligenceLayer
 * }
 *
 * ChecklistInstance = {
 *   id: string, // Enhanced with enterprise routing
 *   tenantId: string,
 *   entityType: string,
 *   entityId: string,
 *   templateId: string,
 *   version: string,
 *   responses: Record<itemId, ChecklistResponse>,
 *   scores: StrategicScores,
 *   intelligence: InstanceIntelligence,
 *   audit: AuditTrail,
 *   collaboration: CollaborationContext,
 *   updatedAt: number
 * }
 */

import taxonomy from "../models/taxonomy";
import { multiTenantDB } from './multiTenantDatabase.js';
import { riskAssessmentEngine } from '../ai/riskAssessmentEngine.js';
import { personalizationEngine } from '../ai/personalizationEngine.js';

// Defensive shims to avoid infinite error loops in dev when certain enterprise services
// are not fully wired. These provide no-op implementations if functions are missing.
function safeCall(obj, method, ...args) {
  try {
    const fn = obj && typeof obj[method] === 'function' ? obj[method] : null;
    if (!fn) return null;
    return fn.apply(obj, args);
  } catch (e) {
    console.warn(`checklistService shim suppressed error calling ${method}:`, e);
    return null;
  }
}

// Phase 1: in-memory plus localStorage for persistence during sessions
const MEMORY_DB = {
  instances: {}
};

const STORAGE_KEY = "__checklist_instances__v1";

/**
 * Enterprise checklist templates with AI-driven intelligence and strategic taxonomy alignment.
 * Each template includes metadata for personalization, industry-specific customization,
 * and intelligent item prioritization based on deal patterns and user behavior.
 */
const ENTERPRISE_TEMPLATES = [
  {
    id: "tmpl_financial_enterprise_v2",
    name: "Financial Due Diligence - Enterprise",
    category: "financial",
    version: "2.0.0",
    metadata: {
      industry_verticals: ["private-equity", "investment-banking", "corporate-development"],
      complexity_level: "advanced",
      estimated_completion_time: 240, // minutes
      prerequisite_data: ["financial_statements", "management_projections", "audit_reports"],
      automation_level: 0.75,
      ai_insights_enabled: true
    },
    intelligence: {
      risk_factors: ["revenue_volatility", "margin_compression", "cash_flow_timing"],
      success_patterns: ["consistent_growth", "margin_expansion", "working_capital_efficiency"],
      market_benchmarks: true,
      predictive_scoring: true
    },
    items: [
      { 
        id: "rev_growth_validation", 
        label: "Revenue Growth Validation with Market Context", 
        weight: 0.25,
        priority: "critical",
        automation_hints: ["financial_model_integration", "market_data_comparison"],
        taxonomy_mapping: "revenue_growth"
      },
      { 
        id: "margin_sustainability", 
        label: "Gross Margin Sustainability Analysis", 
        weight: 0.25,
        priority: "critical",
        automation_hints: ["unit_economics_validation", "competitive_analysis"],
        taxonomy_mapping: "gross_margin"
      },
      { 
        id: "cash_optimization", 
        label: "Cash Management & Runway Optimization", 
        weight: 0.25,
        priority: "high",
        automation_hints: ["cash_flow_modeling", "scenario_planning"],
        taxonomy_mapping: "cash_runway"
      },
      { 
        id: "valuation_methodology", 
        label: "Valuation Methodology & Peer Benchmarking", 
        weight: 0.25,
        priority: "high",
        automation_hints: ["comparable_analysis", "dcf_validation"],
        taxonomy_mapping: "valuation_fit"
      }
    ]
  },
  {
    id: "tmpl_market_intelligence_v2",
    name: "Market Intelligence & Competitive Assessment",
    category: "market",
    version: "2.0.0",
    metadata: {
      industry_verticals: ["venture-capital", "private-equity", "strategic-buyers"],
      complexity_level: "advanced",
      estimated_completion_time: 180,
      prerequisite_data: ["market_research", "competitive_intelligence", "customer_interviews"],
      automation_level: 0.60,
      ai_insights_enabled: true
    },
    intelligence: {
      risk_factors: ["market_saturation", "disruptive_threats", "regulatory_changes"],
      success_patterns: ["market_leadership", "customer_loyalty", "network_effects"],
      market_benchmarks: true,
      predictive_scoring: true
    },
    items: [
      { 
        id: "market_sizing_precision", 
        label: "TAM/SAM/SOM Precision Analysis with Growth Projections", 
        weight: 0.25,
        priority: "critical",
        automation_hints: ["market_research_integration", "growth_modeling"],
        taxonomy_mapping: "tam_sam_som"
      },
      { 
        id: "competitive_moat_analysis", 
        label: "Competitive Moat & Differentiation Strategy", 
        weight: 0.25,
        priority: "critical",
        automation_hints: ["patent_analysis", "customer_switching_costs"],
        taxonomy_mapping: "competition_intensity"
      },
      { 
        id: "demand_pattern_validation", 
        label: "Demand Pattern Validation & Pipeline Quality", 
        weight: 0.25,
        priority: "high",
        automation_hints: ["sales_data_analysis", "customer_retention_modeling"],
        taxonomy_mapping: "demand_signals"
      },
      { 
        id: "regulatory_scenario_planning", 
        label: "Regulatory Scenario Planning & Risk Mitigation", 
        weight: 0.25,
        priority: "medium",
        automation_hints: ["regulatory_monitoring", "policy_impact_analysis"],
        taxonomy_mapping: "regulatory_outlook"
      }
    ]
  },
  {
    id: "tmpl_legal_enterprise_v2",
    name: "Legal Risk Assessment - Enterprise",
    category: "legal",
    version: "2.0.0",
    metadata: {
      industry_verticals: ["private-equity", "investment-banking", "family-office"],
      complexity_level: "expert",
      estimated_completion_time: 300,
      prerequisite_data: ["legal_documents", "ip_portfolio", "litigation_history"],
      automation_level: 0.45,
      ai_insights_enabled: true
    },
    intelligence: {
      risk_factors: ["ip_infringement", "contract_disputes", "regulatory_violations"],
      success_patterns: ["strong_ip_portfolio", "clean_contracts", "compliance_excellence"],
      market_benchmarks: false,
      predictive_scoring: true
    },
    items: [
      { 
        id: "ip_portfolio_strength", 
        label: "IP Portfolio Strength & Freedom to Operate", 
        weight: 0.34,
        priority: "critical",
        automation_hints: ["patent_landscape_analysis", "freedom_to_operate_search"],
        taxonomy_mapping: "ip_position"
      },
      { 
        id: "contract_risk_assessment", 
        label: "Material Contract Risk Assessment & Change of Control", 
        weight: 0.33,
        priority: "critical",
        automation_hints: ["contract_clause_analysis", "change_of_control_triggers"],
        taxonomy_mapping: "contract_risk"
      },
      { 
        id: "litigation_exposure_analysis", 
        label: "Litigation Exposure & Contingent Liability Analysis", 
        weight: 0.33,
        priority: "high",
        automation_hints: ["litigation_database_search", "insurance_coverage_analysis"],
        taxonomy_mapping: "litigation_exposure"
      }
    ]
  },
  {
    id: "tmpl_operational_excellence_v2",
    name: "Operational Excellence & Scalability Assessment",
    category: "operational",
    version: "2.0.0",
    metadata: {
      industry_verticals: ["corporate-development", "venture-capital", "real-estate"],
      complexity_level: "advanced",
      estimated_completion_time: 200,
      prerequisite_data: ["organizational_chart", "process_documentation", "tech_stack_inventory"],
      automation_level: 0.65,
      ai_insights_enabled: true
    },
    intelligence: {
      risk_factors: ["key_person_dependency", "tech_debt", "process_inefficiencies"],
      success_patterns: ["operational_leverage", "process_automation", "scalable_systems"],
      market_benchmarks: true,
      predictive_scoring: true
    },
    items: [
      { 
        id: "execution_capability_assessment", 
        label: "Execution Capability & Team Scalability Assessment", 
        weight: 0.25,
        priority: "critical",
        automation_hints: ["team_capability_mapping", "skills_gap_analysis"],
        taxonomy_mapping: "execution_capacity"
      },
      { 
        id: "supply_chain_resilience", 
        label: "Supply Chain Resilience & Vendor Risk Management", 
        weight: 0.25,
        priority: "high",
        automation_hints: ["vendor_risk_scoring", "supply_chain_mapping"],
        taxonomy_mapping: "supply_chain"
      },
      { 
        id: "technology_scalability", 
        label: "Technology Scalability & Architecture Assessment", 
        weight: 0.25,
        priority: "high",
        automation_hints: ["tech_debt_analysis", "scalability_testing"],
        taxonomy_mapping: "tech_scalability"
      },
      { 
        id: "security_compliance_posture", 
        label: "Security Posture & Compliance Readiness", 
        weight: 0.25,
        priority: "critical",
        automation_hints: ["security_audit", "compliance_gap_analysis"],
        taxonomy_mapping: "security_compliance"
      }
    ]
  }
];

/**
 * Legacy templates maintained for backward compatibility and gradual migration.
 * These will be deprecated in favor of enterprise templates.
 */
const TEMPLATES = [
  {
    id: "tmpl_financial_v1",
    name: "Financial Diligence",
    category: "financial",
    version: "1.0.0",
    items: [
      { id: "rev_growth_evidence", label: "Evidence of Revenue Growth (YoY/QoQ)", weight: 0.25 },
      { id: "margin_quality", label: "Validated Gross Margin Quality", weight: 0.25 },
      { id: "cash_runway_buffer", label: "Cash Runway & Buffer Adequacy", weight: 0.25 },
      { id: "valuation_sanity", label: "Valuation vs. Benchmarks Sanity", weight: 0.25 }
    ]
  },
  {
    id: "tmpl_market_v1",
    name: "Market Readiness",
    category: "market",
    version: "1.0.0",
    items: [
      { id: "tam_defined", label: "TAM/SAM/SOM clearly defined", weight: 0.25 },
      { id: "competition_mapped", label: "Competition mapped with moat view", weight: 0.25 },
      { id: "demand_validated", label: "Demand validated (pipeline/retention)", weight: 0.25 },
      { id: "reg_outlook", label: "Regulatory outlook assessed", weight: 0.25 }
    ]
  },
  {
    id: "tmpl_legal_v1",
    name: "Legal Risk Review",
    category: "legal",
    version: "1.0.0",
    items: [
      { id: "ip_audit", label: "IP position audited", weight: 0.34 },
      { id: "contracts_key_terms", label: "Key contracts reviewed for risk", weight: 0.33 },
      { id: "litigation_review", label: "Litigation exposure reviewed", weight: 0.33 }
    ]
  },
  {
    id: "tmpl_operational_v1",
    name: "Operational Readiness",
    category: "operational",
    version: "1.0.0",
    items: [
      { id: "team_capacity", label: "Execution capacity assessed", weight: 0.25 },
      { id: "supply_risk", label: "Supply chain resilience", weight: 0.25 },
      { id: "tech_scale", label: "Tech scalability validated", weight: 0.25 },
      { id: "sec_compliance", label: "Security & compliance verified", weight: 0.25 }
    ]
  }
];

function loadFromStorage() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        MEMORY_DB.instances = parsed;
      }
    }
  } catch {
    // ignore
  }
}

function saveToStorage() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(MEMORY_DB.instances));
  } catch {
    // ignore
  }
}

// Initialize from storage on module load
loadFromStorage();

/**
 * Get personalized checklist templates with intelligent prioritization.
 * 
 * @param {string} tenantId - Optional tenant ID for multi-tenant filtering
 * @param {Object} userProfile - Optional user profile for personalization
 * @param {Object} options - Additional filtering and customization options
 * @returns {Promise<ChecklistTemplate[]>} Personalized and prioritized templates
 */
export async function getTemplates(tenantId = null, userProfile = null, options = {}) {
  try {
    // Start with enterprise templates for advanced capabilities
    let templates = [...ENTERPRISE_TEMPLATES];
    
    // Add legacy templates for backward compatibility if requested
    if (options.includeLegacy !== false) {
      templates = [...templates, ...TEMPLATES];
    }
    
    // Apply tenant-specific filtering and customization
    if (tenantId && multiTenantDB) {
      try {
        const tenantConfig = await (safeCall(multiTenantDB, 'getTenantConfiguration', tenantId) ?? null);
        if (tenantConfig?.checklist_preferences) {
          templates = applyTenantCustomization(templates, tenantConfig.checklist_preferences);
        }
      } catch (error) {
        console.warn('Failed to load tenant configuration, using default templates:', error);
      }
    }
    
    // Apply intelligent personalization if user profile provided
    if (userProfile && personalizationEngine) {
      try {
        const personalizedTemplates = await (safeCall(personalizationEngine, 'personalizeChecklists',
          templates,
          userProfile,
          options.context || {}
        ) ?? templates);
        templates = personalizedTemplates;
      } catch (error) {
        console.warn('Failed to apply personalization, using default templates:', error);
      }
    }
    
    // Apply industry vertical filtering
    if (options.industry_vertical) {
      templates = templates.filter(template => 
        !template.metadata?.industry_verticals || 
        template.metadata.industry_verticals.includes(options.industry_vertical)
      );
    }
    
    // Apply complexity level filtering
    if (options.complexity_level) {
      templates = templates.filter(template => 
        !template.metadata?.complexity_level || 
        template.metadata.complexity_level === options.complexity_level
      );
    }
    
    // Sort by relevance and strategic priority
    templates.sort((a, b) => {
      // Prioritize enterprise templates
      const aIsEnterprise = a.id.includes('enterprise');
      const bIsEnterprise = b.id.includes('enterprise');
      if (aIsEnterprise && !bIsEnterprise) return -1;
      if (!aIsEnterprise && bIsEnterprise) return 1;
      
      // Then by category weight from taxonomy
      const aCategoryWeight = taxonomy.categories[a.category]?.weight || 0;
      const bCategoryWeight = taxonomy.categories[b.category]?.weight || 0;
      return bCategoryWeight - aCategoryWeight;
    });
    
    return templates;
  } catch (error) {
    console.error('Error in getTemplates:', error);
    // Fallback to basic templates
    return TEMPLATES;
  }
}

/**
 * Apply tenant-specific customization to templates.
 */
function applyTenantCustomization(templates, preferences) {
  return templates.map(template => {
    const customization = preferences[template.category] || preferences[template.id];
    if (!customization) return template;
    
    return {
      ...template,
      name: customization.custom_name || template.name,
      items: template.items.map(item => ({
        ...item,
        weight: customization.item_weights?.[item.id] || item.weight,
        priority: customization.item_priorities?.[item.id] || item.priority
      }))
    };
  });
}

/**
 * Get checklist instance with enterprise features and intelligent insights.
 * 
 * @param {string} tenantId - Tenant identifier for multi-tenant isolation
 * @param {string} entityType - Type of entity (deal, portfolio_company, etc.)
 * @param {string} entityId - Unique entity identifier
 * @param {string} templateId - Optional specific template ID
 * @param {Object} options - Additional options for retrieval and enhancement
 * @returns {Promise<ChecklistInstance | null>} Enhanced checklist instance with intelligence
 */
export async function getInstance(tenantId, entityType, entityId, templateId = null, options = {}) {
  if (!tenantId || !entityType || !entityId) return null;
  
  try {
    const keyPrefix = `${tenantId}:${entityType}:${entityId}:`;
    let instances = Object.values(MEMORY_DB.instances).filter((i) =>
      (i).id.startsWith(keyPrefix)
    );
    
    // Filter by template if specified
    if (templateId) {
      instances = instances.filter(i => i.templateId === templateId);
    }
    
    let instance = instances[0] || null;
    
    if (instance && options.enhance !== false) {
      // Enhance instance with real-time intelligence
      instance = await enhanceInstanceWithIntelligence(instance, options);
      
      // Add collaboration context if enabled
      if (options.includeCollaboration && multiTenantDB) {
        try {
          const collaborationData = await (safeCall(multiTenantDB, 'getCollaborationContext',
            tenantId,
            instance.id
          ) ?? null);
          instance.collaboration = collaborationData;
        } catch (error) {
          console.warn('Failed to load collaboration context:', error);
        }
      }
      
      // Add audit trail if requested
      if (options.includeAudit && multiTenantDB) {
        try {
          const auditData = await (safeCall(multiTenantDB, 'getAuditTrail',
            tenantId,
            instance.id
          ) ?? null);
          instance.audit = auditData;
        } catch (error) {
          console.warn('Failed to load audit trail:', error);
        }
      }
    }
    
    return instance;
  } catch (error) {
    console.error('Error in getInstance:', error);
    return null;
  }
}

/**
 * Enhance checklist instance with AI-driven intelligence and insights.
 */
async function enhanceInstanceWithIntelligence(instance, options = {}) {
  try {
    const template = [...ENTERPRISE_TEMPLATES, ...TEMPLATES].find(t => t.id === instance.templateId);
    if (!template) return instance;
    
    // Generate intelligent insights using risk assessment engine
    let intelligence = instance.intelligence || {};
    
    if (riskAssessmentEngine && template.intelligence?.predictive_scoring) {
      try {
        const riskAssessment = await riskAssessmentEngine.assessChecklist(instance, {
          template,
          market_context: options.market_context
        });
        
        intelligence.risk_assessment = riskAssessment;
        intelligence.completion_prediction = predictCompletionTime(instance, template);
        intelligence.quality_score = calculateQualityScore(instance, template);
      } catch (error) {
        console.warn('Failed to generate AI insights:', error);
      }
    }
    
    // Add strategic recommendations based on responses
    intelligence.recommendations = generateStrategicRecommendations(instance, template);
    
    // Add peer benchmarking if enabled
    if (template.intelligence?.market_benchmarks && options.includeBenchmarks) {
      intelligence.peer_benchmarks = await generatePeerBenchmarks(instance, template);
    }
    
    return {
      ...instance,
      intelligence: {
        ...intelligence,
        last_updated: Date.now(),
        version: '2.0'
      }
    };
  } catch (error) {
    console.error('Error enhancing instance with intelligence:', error);
    return instance;
  }
}

/**
 * Predict completion time based on current progress and historical patterns.
 */
function predictCompletionTime(instance, template) {
  const completedItems = Object.values(instance.responses).filter(r => r.status !== null).length;
  const totalItems = template.items.length;
  const completionRate = completedItems / totalItems;
  
  const estimatedTotal = template.metadata?.estimated_completion_time || 120;
  const remainingTime = estimatedTotal * (1 - completionRate);
  
  return {
    estimated_remaining_minutes: Math.round(remainingTime),
    completion_percentage: Math.round(completionRate * 100),
    items_completed: completedItems,
    items_total: totalItems
  };
}

/**
 * Calculate quality score based on response completeness and detail.
 */
function calculateQualityScore(instance, template) {
  const responses = Object.values(instance.responses);
  const totalItems = template.items.length;
  
  if (totalItems === 0) return 0;
  
  let qualityPoints = 0;
  let maxQualityPoints = totalItems * 3; // Max 3 points per item
  
  responses.forEach(response => {
    if (response.status === 'pass') qualityPoints += 3;
    else if (response.status === 'warn') qualityPoints += 2;
    else if (response.status === 'fail') qualityPoints += 1;
    
    // Bonus for detailed notes
    if (response.note && response.note.length > 20) qualityPoints += 0.5;
  });
  
  return Math.round((qualityPoints / maxQualityPoints) * 100);
}

/**
 * Generate strategic recommendations based on checklist responses and patterns.
 */
function generateStrategicRecommendations(instance, template) {
  const recommendations = [];
  const responses = instance.responses;
  
  // Analyze patterns in responses
  const failedItems = Object.entries(responses)
    .filter(([_, response]) => response.status === 'fail')
    .map(([itemId, _]) => template.items.find(item => item.id === itemId))
    .filter(Boolean);
  
  const warningItems = Object.entries(responses)
    .filter(([_, response]) => response.status === 'warn')
    .map(([itemId, _]) => template.items.find(item => item.id === itemId))
    .filter(Boolean);
  
  // Generate category-specific recommendations
  if (template.category === 'financial') {
    if (failedItems.some(item => item.taxonomy_mapping === 'revenue_growth')) {
      recommendations.push({
        type: 'strategic_risk',
        priority: 'high',
        category: 'financial',
        title: 'Revenue Growth Concerns Identified',
        description: 'Consider deeper revenue quality analysis and market position assessment.',
        actions: ['Conduct customer concentration analysis', 'Review revenue recognition policies', 'Analyze market dynamics']
      });
    }
  }
  
  if (template.category === 'market') {
    if (warningItems.some(item => item.taxonomy_mapping === 'competition_intensity')) {
      recommendations.push({
        type: 'market_intelligence',
        priority: 'medium',
        category: 'market',
        title: 'Competitive Position Review Needed',
        description: 'Market positioning may require additional analysis for strategic clarity.',
        actions: ['Update competitive landscape analysis', 'Assess differentiation factors', 'Review pricing strategy']
      });
    }
  }
  
  return recommendations;
}

/**
 * Generate peer benchmarks for comparative analysis.
 */
async function generatePeerBenchmarks(instance, template) {
  // This would integrate with market data services in production
  return {
    category: template.category,
    peer_average_score: 75,
    percentile_ranking: 'Top 25%',
    industry_standards: {
      completion_time: '3-5 days',
      typical_score_range: '70-85',
      common_risk_areas: ['regulatory_compliance', 'market_dynamics']
    },
    last_updated: new Date().toISOString()
  };
}

/**
 * Save checklist instance with enterprise audit trail and intelligent processing.
 * 
 * @param {ChecklistInstance} instance - The checklist instance to save
 * @param {Object} context - Additional context for audit and intelligence
 * @returns {Promise<ChecklistInstance>} Enhanced saved instance
 */
export async function saveInstance(instance, context = {}) {
  if (!instance || !instance.id) {
    throw new Error("Invalid checklist instance payload");
  }
  
  try {
    // Update scores with latest responses
    const enhancedInstance = updateInstanceScores(instance);
    
    // Add enterprise audit information
    if (context.user_id || context.session_id) {
      enhancedInstance.audit = {
        ...(enhancedInstance.audit || {}),
        last_updated_by: context.user_id,
        session_id: context.session_id,
        update_source: context.source || 'manual',
        change_summary: generateChangeSummary(instance, MEMORY_DB.instances[instance.id]),
        timestamp: Date.now()
      };
    }
    
    // Add collaboration context if multiple users involved
    if (context.collaboration_mode && context.user_id) {
      enhancedInstance.collaboration = {
        ...(enhancedInstance.collaboration || {}),
        active_users: [context.user_id],
        last_activity: Date.now(),
        mode: context.collaboration_mode // 'review', 'edit', 'approve'
      };
    }
    
    // Store in memory with timestamp
    MEMORY_DB.instances[instance.id] = {
      ...enhancedInstance,
      updatedAt: Date.now()
    };
    
    // Persist to localStorage
    saveToStorage();
    
    // Async: Store in enterprise database if available
    if (multiTenantDB && context.persist_to_database !== false) {
      try {
        await safeCall(multiTenantDB, 'upsertChecklistInstance', enhancedInstance.tenantId, enhancedInstance);
      } catch (error) {
        console.warn('Failed to persist to enterprise database:', error);
        // Continue with local storage success
      }
    }
    
    // Async: Trigger intelligent insights update
    if (context.trigger_intelligence !== false) {
      setImmediate(async () => {
        try {
          await updateInstanceIntelligence(enhancedInstance, context);
        } catch (error) {
          console.warn('Failed to update intelligence insights:', error);
        }
      });
    }
    
    return MEMORY_DB.instances[instance.id];
  } catch (error) {
    console.error('Error saving checklist instance:', error);
    throw error;
  }
}

/**
 * Generate a summary of changes for audit purposes.
 */
function generateChangeSummary(newInstance, oldInstance) {
  if (!oldInstance) return 'Initial creation';
  
  const changes = [];
  
  // Check for response changes
  Object.keys(newInstance.responses).forEach(itemId => {
    const newResponse = newInstance.responses[itemId];
    const oldResponse = oldInstance.responses?.[itemId];
    
    if (!oldResponse || oldResponse.status !== newResponse.status) {
      changes.push(`${itemId}: ${oldResponse?.status || 'null'} → ${newResponse.status}`);
    }
    
    if (oldResponse?.note !== newResponse?.note) {
      changes.push(`${itemId} note updated`);
    }
  });
  
  // Check for score changes
  if (oldInstance.scores?.categoryScore !== newInstance.scores?.categoryScore) {
    changes.push(`Category score: ${oldInstance.scores?.categoryScore} → ${newInstance.scores?.categoryScore}`);
  }
  
  return changes.length > 0 ? changes.join('; ') : 'Minor updates';
}

/**
 * Update instance intelligence based on new responses and context.
 */
async function updateInstanceIntelligence(instance, context) {
  try {
    const template = [...ENTERPRISE_TEMPLATES, ...TEMPLATES].find(t => t.id === instance.templateId);
    if (!template) return;
    
    // Update risk assessment if significant changes
    if (riskAssessmentEngine && hasSignificantChanges(instance, context)) {
      const riskUpdate = await (safeCall(riskAssessmentEngine, 'assessChecklist', instance, {
        template,
        incremental: true,
        context
      }) ?? null);
      if (riskUpdate) {
        // Store updated intelligence (this would typically be persisted)
        console.log('Updated risk assessment for instance:', instance.id, riskUpdate);
      }
    }
    
    // Update personalization learning if user context available
    if (personalizationEngine && context.user_id) {
      await safeCall(personalizationEngine, 'updateUserLearning', context.user_id, {
        checklist_interaction: {
          template_id: instance.templateId,
          completion_pattern: calculateCompletionPattern(instance),
          response_quality: calculateQualityScore(instance, template),
          time_spent: context.time_spent || null
        }
      });
    }
  } catch (error) {
    console.error('Error updating instance intelligence:', error);
  }
} // end updateInstanceIntelligence

/**
 * Determine if changes are significant enough to trigger intelligence updates.
 */
function hasSignificantChanges(instance, context) {
  // Significant if:
  // - Any critical item status changed
  // - Category score changed by more than 5 points
  // - Multiple items changed in single session
  return context.change_summary?.includes('critical') || 
         context.significant_changes === true ||
         (context.change_summary?.match(/→/g) || []).length > 2;
}

/**
 * Calculate completion pattern for learning purposes.
 */
function calculateCompletionPattern(instance) {
  const responses = Object.values(instance.responses);
  const completed = responses.filter(r => r.status !== null);
  
  return {
    completion_rate: completed.length / responses.length,
    quality_distribution: {
      pass: completed.filter(r => r.status === 'pass').length,
      warn: completed.filter(r => r.status === 'warn').length,
      fail: completed.filter(r => r.status === 'fail').length
    },
    note_completeness: completed.filter(r => r.note && r.note.length > 10).length / completed.length
  };
}

/**
 * Create a blank checklist instance with enterprise features and intelligent defaults.
 * 
 * @param {string} tenantId - Tenant identifier
 * @param {string} entityType - Entity type (deal, portfolio_company, etc.)
 * @param {string} entityId - Unique entity identifier
 * @param {string} templateId - Template to base instance on
 * @param {Object} options - Additional options for customization
 * @returns {ChecklistInstance} New instance with intelligent defaults
 */
export function createBlankInstance(tenantId, entityType, entityId, templateId, options = {}) {
  // Try enterprise templates first, then fall back to legacy
  let template = ENTERPRISE_TEMPLATES.find((t) => t.id === templateId);
  if (!template) {
    template = TEMPLATES.find((t) => t.id === templateId);
  }
  
  if (!template) throw new Error(`Unknown template: ${templateId}`);
  
  const id = `${tenantId}:${entityType}:${entityId}:${templateId}`;
  
  // Create responses with intelligent defaults
  const responses = {};
  template.items.forEach((item) => {
    responses[item.id] = {
      status: null,
      note: "",
      priority: item.priority || "medium",
      automation_status: item.automation_hints ? "available" : "manual",
      estimated_effort: estimateItemEffort(item, template.metadata),
      taxonomy_factor: item.taxonomy_mapping || null
    };
  });
  
  // Create instance with enterprise features
  const instance = {
    id,
    tenantId,
    entityType,
    entityId,
    templateId,
    version: template.version,
    responses,
    scores: {
      categoryScore: 0,
      overallScore: 0,
      qualityScore: 0,
      riskScore: 0
    },
    metadata: {
      created_at: Date.now(),
      created_by: options.user_id || 'system',
      template_metadata: template.metadata,
      customization_level: options.customization_level || 'standard',
      industry_context: options.industry_context || null,
      deal_context: options.deal_context || null
    },
    intelligence: {
      completion_prediction: {
        estimated_hours: (template.metadata?.estimated_completion_time || 120) / 60,
        difficulty_level: template.metadata?.complexity_level || 'standard',
        automation_potential: calculateAutomationPotential(template)
      },
      recommendations: generateInitialRecommendations(template, options),
      risk_flags: identifyInitialRiskFlags(template, options),
      version: '2.0'
    },
    collaboration: {
      mode: options.collaboration_mode || 'individual',
      assigned_users: options.assigned_users || [],
      review_requirements: determineReviewRequirements(template, options)
    },
    audit: {
      created_at: Date.now(),
      created_by: options.user_id || 'system',
      creation_context: options.creation_context || 'manual',
      initial_configuration: {
        template_id: templateId,
        customization_applied: Object.keys(options).length > 0
      }
    },
    updatedAt: Date.now()
  };
  
  // Apply tenant-specific customizations if available
  if (options.tenant_customization) {
    applyTenantCustomizationToInstance(instance, options.tenant_customization);
  }
  
  return instance;
}

/**
 * Estimate effort required for a checklist item.
 */
function estimateItemEffort(item, templateMetadata) {
  const baseEffort = templateMetadata?.estimated_completion_time || 120;
  const itemWeight = item.weight || 0.25;
  const complexityMultiplier = item.priority === 'critical' ? 1.5 : 1.0;
  
  return Math.round((baseEffort * itemWeight * complexityMultiplier) / 4); // in minutes
}

/**
 * Calculate automation potential for a template.
 */
function calculateAutomationPotential(template) {
  const automationLevel = template.metadata?.automation_level || 0;
  const automatedItems = template.items.filter(item => item.automation_hints?.length > 0).length;
  const totalItems = template.items.length;
  
  return {
    overall_percentage: Math.round(automationLevel * 100),
    automated_items: automatedItems,
    total_items: totalItems,
    manual_items: totalItems - automatedItems
  };
}

/**
 * Generate initial recommendations for a new checklist.
 */
function generateInitialRecommendations(template, options) {
  const recommendations = [];
  
  // Template-specific recommendations
  if (template.category === 'financial') {
    recommendations.push({
      type: 'preparation',
      priority: 'high',
      title: 'Prepare Financial Data Package',
      description: 'Gather audited financials, management projections, and cash flow statements.',
      estimated_time: 60
    });
  }
  
  if (template.category === 'market') {
    recommendations.push({
      type: 'research',
      priority: 'medium',
      title: 'Conduct Market Research',
      description: 'Gather industry reports, competitive analysis, and customer feedback.',
      estimated_time: 120
    });
  }
  
  // Automation recommendations
  const automatedItems = template.items.filter(item => item.automation_hints?.length > 0);
  if (automatedItems.length > 0) {
    recommendations.push({
      type: 'automation',
      priority: 'low',
      title: 'Enable Automation Features',
      description: `${automatedItems.length} items can be automated to save time.`,
      automated_items: automatedItems.map(item => item.id)
    });
  }
  
  return recommendations;
}

/**
 * Identify initial risk flags based on template and context.
 */
function identifyInitialRiskFlags(template, options) {
  const riskFlags = [];
  
  // Template complexity risks
  if (template.metadata?.complexity_level === 'expert') {
    riskFlags.push({
      type: 'complexity',
      level: 'medium',
      description: 'Expert-level template requires specialized knowledge'
    });
  }
  
  // Industry-specific risks
  if (options.industry_context === 'regulated') {
    riskFlags.push({
      type: 'regulatory',
      level: 'high',
      description: 'Regulated industry requires additional compliance considerations'
    });
  }
  
  // Deal context risks
  if (options.deal_context?.deal_size > 100000000) { // $100M+
    riskFlags.push({
      type: 'scale',
      level: 'medium',
      description: 'Large deal size requires enhanced due diligence depth'
    });
  }
  
  return riskFlags;
}

/**
 * Determine review requirements based on template and options.
 */
function determineReviewRequirements(template, options) {
  const requirements = {
    required_reviewers: 1,
    approval_threshold: 0.8, // 80% score required
    review_stages: ['initial', 'final']
  };
  
  // Adjust based on template complexity
  if (template.metadata?.complexity_level === 'expert') {
    requirements.required_reviewers = 2;
    requirements.approval_threshold = 0.85;
    requirements.review_stages = ['initial', 'technical', 'final'];
  }
  
  // Adjust based on deal context
  if (options.deal_context?.deal_size > 50000000) { // $50M+
    requirements.required_reviewers = Math.max(requirements.required_reviewers, 2);
    requirements.approval_threshold = Math.max(requirements.approval_threshold, 0.85);
  }
  
  return requirements;
}

/**
 * Apply tenant-specific customizations to an instance.
 */
function applyTenantCustomizationToInstance(instance, customization) {
  // Apply custom scoring weights
  if (customization.scoring_weights) {
    Object.keys(customization.scoring_weights).forEach(itemId => {
      if (instance.responses[itemId]) {
        instance.responses[itemId].custom_weight = customization.scoring_weights[itemId];
      }
    });
  }
  
  // Apply custom review requirements
  if (customization.review_requirements) {
    instance.collaboration.review_requirements = {
      ...instance.collaboration.review_requirements,
      ...customization.review_requirements
    };
  }
  
  // Apply custom risk thresholds
  if (customization.risk_thresholds) {
    instance.intelligence.risk_thresholds = customization.risk_thresholds;
  }
}

/**
 * Compute enhanced category score with weighted factors and intelligent adjustments.
 * Incorporates taxonomy alignment, response quality, and strategic context.
 * 
 * @param {ChecklistTemplate} template - Template with items and metadata
 * @param {Object} responses - User responses to checklist items
 * @param {Object} options - Additional scoring options and context
 * @returns {number} Enhanced category score (0-100)
 */
export function computeCategoryScore(template, responses, options = {}) {
  if (!template || !responses) return 0;
  
  let totalScore = 0;
  let totalWeight = 0;
  let qualityAdjustment = 0;
  
  template.items.forEach((item) => {
    const response = responses[item.id];
    const itemWeight = response?.custom_weight || item.weight || 0;
    
    // Base score calculation
    let itemScore = 0;
    if (response?.status === "pass") itemScore = 1;
    else if (response?.status === "warn") itemScore = 0.5;
    else if (response?.status === "fail") itemScore = 0;
    
    // Quality adjustment based on note detail and context
    if (response?.note && response.note.length > 20) {
      qualityAdjustment += itemWeight * 0.05; // 5% bonus for detailed notes
    }
    
    // Priority adjustment for critical items
    if (item.priority === 'critical' && response?.status === 'fail') {
      itemScore = Math.min(itemScore, 0.3); // Cap score for failed critical items
    }
    
    // Taxonomy alignment bonus
    if (item.taxonomy_mapping && options.apply_taxonomy_bonus) {
      const taxonomyFactor = taxonomy.categories[template.category]?.factors
        .find(f => f.id === item.taxonomy_mapping);
      if (taxonomyFactor && response?.status === 'pass') {
        qualityAdjustment += itemWeight * 0.03; // 3% bonus for taxonomy alignment
      }
    }
    
    totalScore += itemScore * itemWeight;
    totalWeight += itemWeight;
  });
  
  // Normalize and apply quality adjustments
  let normalized = totalWeight > 0 ? (totalScore / totalWeight) : 0;
  normalized = Math.max(0, Math.min(1, normalized + qualityAdjustment));
  
  // Apply context-based adjustments
  if (options.market_context) {
    normalized = applyMarketContextAdjustment(normalized, template.category, options.market_context);
  }
  
  return Math.round(normalized * 100);
}

/**
 * Apply market context adjustments to scoring.
 */
function applyMarketContextAdjustment(score, category, marketContext) {
  // Market volatility adjustments
  if (marketContext.volatility === 'high') {
    if (category === 'financial') score *= 0.95; // 5% penalty for financial in volatile markets
    if (category === 'market') score *= 0.90;    // 10% penalty for market assessment
  }
  
  // Regulatory environment adjustments
  if (marketContext.regulatory_pressure === 'high' && category === 'legal') {
    score *= 0.92; // 8% penalty for legal in high-regulation environment
  }
  
  return Math.max(0, Math.min(1, score));
}

/**
 * Compute strategic overall score using enhanced taxonomy weights and context.
 * Integrates multiple intelligence layers for comprehensive assessment.
 */
export function computeOverallScore(template, categoryScore, options = {}) {
  const category = template.category;
  const categoryDefinition = taxonomy.categories[category];
  const baseWeight = categoryDefinition?.weight ?? 0.25;
  
  // Strategic weight adjustments based on deal context
  let adjustedWeight = baseWeight;
  if (options.deal_context) {
    adjustedWeight = adjustDealContextWeight(baseWeight, category, options.deal_context);
  }
  
  // Industry vertical adjustments
  if (options.industry_vertical && template.metadata?.industry_verticals) {
    const isOptimized = template.metadata.industry_verticals.includes(options.industry_vertical);
    if (isOptimized) adjustedWeight *= 1.1; // 10% bonus for industry-optimized templates
  }
  
  // Multi-template aggregation (for future enterprise features)
  if (options.aggregate_templates && options.other_scores) {
    return computeAggregateScore(categoryScore, adjustedWeight, options.other_scores);
  }
  
  // Single template projection with strategic weighting
  const projectedScore = Math.round(categoryScore * adjustedWeight + (100 * (1 - adjustedWeight)) * 0.5);
  return Math.max(0, Math.min(100, projectedScore));
}

/**
 * Adjust category weights based on deal context and strategic priorities.
 */
function adjustDealContextWeight(baseWeight, category, dealContext) {
  let weight = baseWeight;
  
  // Deal size adjustments
  if (dealContext.deal_size > 100000000) { // $100M+
    if (category === 'financial') weight *= 1.2;  // Increase financial weight
    if (category === 'legal') weight *= 1.15;     // Increase legal weight
  }
  
  // Deal stage adjustments
  if (dealContext.stage === 'pre_loi') {
    if (category === 'market') weight *= 1.3;     // Market is critical pre-LOI
  } else if (dealContext.stage === 'due_diligence') {
    if (category === 'operational') weight *= 1.25; // Operations critical in DD
  }
  
  // Industry risk adjustments
  if (dealContext.industry_risk === 'high') {
    if (category === 'legal') weight *= 1.2;      // Legal more important in high-risk industries
    if (category === 'operational') weight *= 1.15;
  }
  
  return weight;
}

/**
 * Compute aggregate score across multiple templates for enterprise scenarios.
 */
function computeAggregateScore(currentScore, currentWeight, otherScores) {
  let totalWeightedScore = currentScore * currentWeight;
  let totalWeight = currentWeight;
  
  otherScores.forEach(({ score, weight, category }) => {
    totalWeightedScore += score * weight;
    totalWeight += weight;
  });
  
  return totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : currentScore;
}

/**
 * Update checklist instance scores with enhanced intelligence and strategic context.
 * Computes multiple score dimensions and intelligent insights.
 * 
 * @param {ChecklistInstance} instance - Instance to update
 * @param {Object} options - Additional context for enhanced scoring
 * @returns {ChecklistInstance} Updated instance with comprehensive scoring
 */
export function updateInstanceScores(instance, options = {}) {
  // Find template (try enterprise first, then legacy)
  let template = ENTERPRISE_TEMPLATES.find((t) => t.id === instance.templateId);
  if (!template) {
    template = TEMPLATES.find((t) => t.id === instance.templateId);
  }
  
  if (!template) return instance;
  
  // Compute enhanced scores
  const categoryScore = computeCategoryScore(template, instance.responses, {
    apply_taxonomy_bonus: true,
    market_context: options.market_context,
    ...options
  });
  
  const overallScore = computeOverallScore(template, categoryScore, {
    deal_context: options.deal_context,
    industry_vertical: options.industry_vertical,
    ...options
  });
  
  // Compute additional intelligence scores
  const qualityScore = calculateQualityScore(instance, template);
  const riskScore = calculateRiskScore(instance, template, options);
  const completionScore = calculateCompletionScore(instance, template);
  
  // Generate strategic insights
  const strategicInsights = generateStrategicInsights(instance, template, {
    categoryScore,
    overallScore,
    qualityScore,
    riskScore,
    ...options
  });
  
  // Update instance with enhanced scoring
  const updatedInstance = {
    ...instance,
    scores: {
      categoryScore,
      overallScore,
      qualityScore,
      riskScore,
      completionScore,
      // Strategic score components
      strategic_alignment: calculateStrategicAlignment(instance, template, options),
      market_readiness: calculateMarketReadiness(instance, template, options),
      execution_confidence: calculateExecutionConfidence(instance, template, options)
    },
    intelligence: {
      ...(instance.intelligence || {}),
      strategic_insights: strategicInsights,
      score_breakdown: {
        category_factors: analyzeScoreFactors(instance, template),
        improvement_areas: identifyImprovementAreas(instance, template),
        strengths: identifyStrengths(instance, template)
      },
      benchmarks: options.include_benchmarks ? generateScoreBenchmarks(categoryScore, template) : null,
      last_computed: Date.now()
    },
    updatedAt: Date.now()
  };
  
  return updatedInstance;
}

/**
 * Calculate risk score based on failed items and strategic importance.
 */
function calculateRiskScore(instance, template, options = {}) {
  const totalItems = template.items.length;
  
  if (totalItems === 0) return 0;
  
  let riskPoints = 0;
  let maxRiskPoints = 0;
  
  template.items.forEach(item => {
    const response = instance.responses[item.id];
    const itemRisk = item.priority === 'critical' ? 3 : item.priority === 'high' ? 2 : 1;
    maxRiskPoints += itemRisk;
    
    if (response?.status === 'fail') riskPoints += itemRisk;
    else if (response?.status === 'warn') riskPoints += itemRisk * 0.5;
  });
  
  return Math.round((riskPoints / maxRiskPoints) * 100);
}

/**
 * Calculate completion score based on response completeness and quality.
 */
function calculateCompletionScore(instance, template) {
  const responses = Object.values(instance.responses);
  const totalItems = template.items.length;
  
  if (totalItems === 0) return 100;
  
  const completedItems = responses.filter(r => r.status !== null).length;
  const completionRate = completedItems / totalItems;
  
  // Bonus for detailed notes
  const detailedNotes = responses.filter(r => r.note && r.note.length > 20).length;
  const noteBonus = (detailedNotes / totalItems) * 10; // Up to 10 point bonus
  
  return Math.min(100, Math.round(completionRate * 100 + noteBonus));
}

/**
 * Calculate strategic alignment score based on taxonomy and business context.
 */
function calculateStrategicAlignment(instance, template, options = {}) {
  let alignmentScore = 70; // Base alignment
  
  // Industry vertical alignment
  if (options.industry_vertical && template.metadata?.industry_verticals) {
    const isAligned = template.metadata.industry_verticals.includes(options.industry_vertical);
    alignmentScore += isAligned ? 15 : -10;
  }
  
  // Deal stage alignment
  if (options.deal_context?.stage) {
    const stageAlignment = getStageAlignment(template.category, options.deal_context.stage);
    alignmentScore += stageAlignment;
  }
  
  return Math.max(0, Math.min(100, alignmentScore));
}

/**
 * Calculate market readiness score based on market-facing responses.
 */
function calculateMarketReadiness(instance, template, options = {}) {
  if (template.category !== 'market') return null;
  
  const marketItems = template.items.filter(item => 
    item.taxonomy_mapping && ['tam_sam_som', 'demand_signals'].includes(item.taxonomy_mapping)
  );
  
  let marketScore = 0;
  let totalWeight = 0;
  
  marketItems.forEach(item => {
    const response = instance.responses[item.id];
    const weight = item.weight || 0.25;
    
    if (response?.status === 'pass') marketScore += weight;
    else if (response?.status === 'warn') marketScore += weight * 0.5;
    
    totalWeight += weight;
  });
  
  return totalWeight > 0 ? Math.round((marketScore / totalWeight) * 100) : 50;
}

/**
 * Calculate execution confidence based on operational and team factors.
 */
function calculateExecutionConfidence(instance, template, options = {}) {
  if (template.category !== 'operational') return null;
  
  const executionItems = template.items.filter(item => 
    item.taxonomy_mapping && ['execution_capacity', 'tech_scalability'].includes(item.taxonomy_mapping)
  );
  
  let confidenceScore = 0;
  let totalWeight = 0;
  
  executionItems.forEach(item => {
    const response = instance.responses[item.id];
    const weight = item.weight || 0.25;
    
    if (response?.status === 'pass') confidenceScore += weight;
    else if (response?.status === 'warn') confidenceScore += weight * 0.6;
    
    totalWeight += weight;
  });
  
  return totalWeight > 0 ? Math.round((confidenceScore / totalWeight) * 100) : 60;
}

/**
 * Generate strategic insights based on scoring patterns and context.
 */
function generateStrategicInsights(instance, template, scoreContext) {
  const insights = [];
  
  // Category-specific insights
  if (template.category === 'financial' && scoreContext.categoryScore < 70) {
    insights.push({
      type: 'financial_risk',
      severity: 'medium',
      message: 'Financial assessment indicates areas requiring attention before proceeding.',
      recommendation: 'Focus on revenue quality and margin sustainability before advancing.',
      impact: 'Deal progression may be delayed without addressing financial concerns.'
    });
  }
  
  if (template.category === 'market' && scoreContext.market_readiness < 60) {
    insights.push({
      type: 'market_risk',
      severity: 'high',
      message: 'Market readiness score suggests significant market-related risks.',
      recommendation: 'Conduct additional market validation and competitive analysis.',
      impact: 'Market positioning may affect deal valuation and strategic fit.'
    });
  }
  
  // Cross-category insights
  if (scoreContext.riskScore > 30) {
    insights.push({
      type: 'risk_management',
      severity: 'high',
      message: 'Multiple risk factors identified across assessment areas.',
      recommendation: 'Develop comprehensive risk mitigation strategy.',
      impact: 'High risk profile may require additional due diligence or deal restructuring.'
    });
  }
  
  // Quality insights
  if (scoreContext.qualityScore > 85) {
    insights.push({
      type: 'quality_excellence',
      severity: 'positive',
      message: 'Assessment demonstrates high-quality analysis and documentation.',
      recommendation: 'Maintain current quality standards and consider as model for future assessments.',
      impact: 'High-quality assessment supports confident decision-making.'
    });
  }
  
  return insights;
}

/**
 * Analyze score factors for detailed breakdown.
 */
function analyzeScoreFactors(instance, template) {
  return template.items.map(item => {
    const response = instance.responses[item.id];
    return {
      item_id: item.id,
      item_label: item.label,
      weight: item.weight,
      status: response?.status || 'pending',
      contribution: calculateItemContribution(item, response),
      taxonomy_factor: item.taxonomy_mapping
    };
  });
}

/**
 * Identify areas needing improvement.
 */
function identifyImprovementAreas(instance, template) {
  return template.items
    .filter(item => {
      const response = instance.responses[item.id];
      return response?.status === 'fail' || response?.status === 'warn';
    })
    .map(item => ({
      item_id: item.id,
      item_label: item.label,
      current_status: instance.responses[item.id]?.status,
      priority: item.priority,
      estimated_effort: estimateItemEffort(item, template.metadata),
      taxonomy_factor: item.taxonomy_mapping
    }))
    .sort((a, b) => {
      const priorityOrder = { critical: 3, high: 2, medium: 1, low: 0 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
}

/**
 * Identify assessment strengths.
 */
function identifyStrengths(instance, template) {
  return template.items
    .filter(item => instance.responses[item.id]?.status === 'pass')
    .map(item => ({
      item_id: item.id,
      item_label: item.label,
      weight: item.weight,
      taxonomy_factor: item.taxonomy_mapping,
      note_quality: instance.responses[item.id]?.note?.length > 20 ? 'detailed' : 'basic'
    }));
}

/**
 * Generate score benchmarks for comparative analysis.
 */
function generateScoreBenchmarks(categoryScore, template) {
  // This would integrate with market data in production
  const benchmarks = {
    industry_average: 72,
    top_quartile: 85,
    median: 68,
    bottom_quartile: 55
  };
  
  let percentile;
  if (categoryScore >= benchmarks.top_quartile) percentile = 'Top 25%';
  else if (categoryScore >= benchmarks.median) percentile = 'Above Median';
  else if (categoryScore >= benchmarks.bottom_quartile) percentile = 'Below Median';
  else percentile = 'Bottom 25%';
  
  return {
    current_score: categoryScore,
    benchmarks,
    percentile_ranking: percentile,
    category: template.category,
    benchmark_date: new Date().toISOString()
  };
}

/**
 * Calculate individual item contribution to overall score.
 */
function calculateItemContribution(item, response) {
  const weight = item.weight || 0;
  const statusValue = response?.status === 'pass' ? 1 : 
                     response?.status === 'warn' ? 0.5 : 0;
  return Math.round(weight * statusValue * 100);
}

/**
 * Get stage alignment bonus/penalty for different categories.
 */
function getStageAlignment(category, stage) {
  const alignmentMatrix = {
    'initial_review': { market: 10, financial: 5, legal: 0, operational: 0 },
    'pre_loi': { market: 15, financial: 10, legal: 5, operational: 5 },
    'due_diligence': { financial: 15, legal: 15, operational: 15, market: 5 },
    'closing': { legal: 20, financial: 10, operational: 10, market: 0 }
  };
  
  return alignmentMatrix[stage]?.[category] || 0;
}

/**
 * Generate intelligent checklist based on deal data and user context.
 * Uses AI and pattern recognition to create customized assessment frameworks.
 * 
 * @param {Object} dealData - Deal-specific information and context
 * @param {Object} userContext - User profile and preferences
 * @returns {Promise<ChecklistTemplate>} AI-generated custom checklist template
 */
export async function generateIntelligentChecklist(dealData, userContext) {
  try {
    // Use personalization engine to generate custom template
    if (personalizationEngine) {
      const customTemplate = await safeCall(personalizationEngine, 'generateCustomChecklist', {
        deal_data: dealData,
        user_context: userContext,
        base_templates: [...ENTERPRISE_TEMPLATES, ...TEMPLATES]
      });
      
      if (customTemplate) return customTemplate;
    }
    
    // Fallback: Select and customize best-fit template
    const bestTemplate = selectBestFitTemplate(dealData, userContext);
    return customizeTemplateForDeal(bestTemplate, dealData, userContext);
  } catch (error) {
    console.error('Error generating intelligent checklist:', error);
    // Fallback to standard template selection
    return selectBestFitTemplate(dealData, userContext);
  }
}

/**
 * Assess strategic risk for a checklist instance with market context.
 * 
 * @param {ChecklistInstance} instance - Checklist instance to assess
 * @param {Object} marketContext - Current market conditions and outlook
 * @returns {Promise<Object>} Comprehensive risk assessment
 */
export async function assessStrategicRisk(instance, marketContext) {
  try {
    if (riskAssessmentEngine) {
      return await riskAssessmentEngine.assessStrategicRisk(instance, marketContext);
    }
    
    // Fallback: Basic risk assessment
    return generateBasicRiskAssessment(instance, marketContext);
  } catch (error) {
    console.error('Error assessing strategic risk:', error);
    return generateBasicRiskAssessment(instance, marketContext);
  }
}

/**
 * Select best-fit template based on deal characteristics.
 */
function selectBestFitTemplate(dealData, userContext) {
  // Prioritize enterprise templates for advanced features
  let candidates = [...ENTERPRISE_TEMPLATES];
  
  // Filter by industry vertical if specified
  if (dealData.industry) {
    candidates = candidates.filter(template => 
      !template.metadata?.industry_verticals || 
      template.metadata.industry_verticals.includes(dealData.industry)
    );
  }
  
  // Select by deal stage priority
  const stagePriority = {
    'initial_review': ['market', 'financial', 'legal', 'operational'],
    'due_diligence': ['financial', 'operational', 'legal', 'market'],
    'closing': ['legal', 'operational', 'financial', 'market']
  };
  
  const priority = stagePriority[dealData.stage] || stagePriority['due_diligence'];
  const preferredCategory = priority[0];
  
  const bestTemplate = candidates.find(t => t.category === preferredCategory) || 
                      ENTERPRISE_TEMPLATES[0] || 
                      TEMPLATES[0];
  
  return bestTemplate;
}

/**
 * Customize template based on specific deal requirements.
 */
function customizeTemplateForDeal(template, dealData, userContext) {
  const customTemplate = JSON.parse(JSON.stringify(template)); // Deep clone
  
  // Adjust item priorities based on deal size
  if (dealData.deal_size > 100000000) { // $100M+
    customTemplate.items.forEach(item => {
      if (item.taxonomy_mapping === 'contract_risk' || item.taxonomy_mapping === 'litigation_exposure') {
        item.priority = 'critical';
        item.weight = Math.min(1.0, item.weight * 1.2);
      }
    });
  }
  
  // Add industry-specific items
  if (dealData.industry === 'technology') {
    customTemplate.items.push({
      id: 'ip_tech_assessment',
      label: 'Technology IP & Trade Secrets Assessment',
      weight: 0.15,
      priority: 'high',
      taxonomy_mapping: 'ip_position',
      automation_hints: ['patent_search', 'trade_secret_audit']
    });
  }
  
  // Update metadata
  customTemplate.id = `custom_${template.id}_${Date.now()}`;
  customTemplate.name = `${template.name} (Customized)`;
  customTemplate.metadata = {
    ...customTemplate.metadata,
    customized: true,
    customization_context: {
      deal_data: dealData,
      user_context: userContext.user_id,
      created_at: Date.now()
    }
  };
  
  return customTemplate;
}

/**
 * Generate basic risk assessment as fallback.
 */
function generateBasicRiskAssessment(instance, marketContext) {
  const template = [...ENTERPRISE_TEMPLATES, ...TEMPLATES].find(t => t.id === instance.templateId);
  const riskScore = calculateRiskScore(instance, template);
  
  return {
    overall_risk: riskScore > 50 ? 'high' : riskScore > 25 ? 'medium' : 'low',
    risk_score: riskScore,
    primary_risks: identifyPrimaryRisks(instance, template),
    market_impact: assessMarketImpact(marketContext),
    recommendations: generateRiskRecommendations(riskScore, instance, template),
    confidence: 0.7, // Basic assessment confidence
    generated_at: Date.now()
  };
}

/**
 * Identify primary risk areas from checklist responses.
 */
function identifyPrimaryRisks(instance, template) {
  return template.items
    .filter(item => instance.responses[item.id]?.status === 'fail')
    .map(item => ({
      category: template.category,
      factor: item.taxonomy_mapping,
      description: item.label,
      severity: item.priority
    }))
    .slice(0, 5); // Top 5 risks
}

/**
 * Assess market impact on risk profile.
 */
function assessMarketImpact(marketContext) {
  if (!marketContext) return 'neutral';
  
  let impact = 'neutral';
  if (marketContext.volatility === 'high') impact = 'negative';
  if (marketContext.growth_outlook === 'positive') impact = impact === 'negative' ? 'mixed' : 'positive';
  
  return impact;
}

/**
 * Generate risk-based recommendations.
 */
function generateRiskRecommendations(riskScore, instance, template) {
  const recommendations = [];
  
  if (riskScore > 50) {
    recommendations.push('Conduct comprehensive risk mitigation planning');
    recommendations.push('Consider additional due diligence in high-risk areas');
  }
  
  if (riskScore > 75) {
    recommendations.push('Evaluate deal structure modifications to address risks');
    recommendations.push('Engage specialized advisors for critical risk areas');
  }
  
  return recommendations;
}
