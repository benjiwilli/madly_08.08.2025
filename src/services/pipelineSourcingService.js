/**
 * Enterprise Pipeline & Sourcing Service
 * Institutional-grade business logic for pipeline management, lead scoring, and sourcing operations
 * Enhanced with enterprise security, advanced analytics, and workflow automation
 */

import { PipelineProspect, BankerCoverage, SignalIngestion, PIPELINE_STAGES, PIPELINE_STAGE_CONFIG, SIGNAL_SOURCES } from '../models/PipelineModels.js';
import { auditService } from './auditService.js';
import { rbacService } from './rbacService.js';
import { trackEvent, createAnalyticsStream } from '../utils/analytics.js';
import { encryptionService } from './security/encryptionService.js';
import workflowEngine from './workflow/workflowEngine.js';
import integrationHub from './integrations/integrationHub.js';
import mlAnalyticsEngine from './analytics/mlAnalyticsEngine.js';
import complianceMonitor from './compliance/complianceMonitor.js';
import performanceMonitor from './monitoring/performanceMonitor.js';

class PipelineSourcingService {
  constructor() {
    // Core data stores with encryption
    this.prospects = new Map();
    this.bankerCoverage = new Map();
    this.signals = new Map();
    this.targetLists = new Map();
    this.ndaVault = new Map();
    this.relationships = new Map();
    this.workflows = new Map();
    this.templates = new Map();
    this.approvals = new Map();
    
    // Enterprise capabilities
    this.mlEngine = mlAnalyticsEngine;
    this.integrationManager = integrationHub; // use singleton instance (not a constructor)
    this.workflowManager = workflowEngine;
    this.complianceTracker = complianceMonitor;
    this.performanceTracker = performanceMonitor;
    
    // Initialize analytics with enhanced streaming
    this.analyticsStreamId = 'enterprise_pipeline_sourcing';
    createAnalyticsStream(this.analyticsStreamId, {
      name: 'Enterprise Pipeline & Sourcing Analytics',
      type: 'institutional_operations',
      retention: 2555, // 7 years for compliance
      encryption: true,
      realTimeStreaming: true,
      mlAnalytics: true
    });
    
    // Performance monitoring
    this.performanceTracker.startMonitoring(this);
    
    // Initialize mock data for demo/dev mode
    if (typeof this.initializeMockData === 'function') {
      this.initializeMockData();
    }
  }

  // ============= PROSPECT MANAGEMENT =============

  // Create new prospect
  async createProspect(prospectData, userId) {
    // Check permissions
    if (!rbacService.hasPermission(userId, null, 'deal.create')) {
      throw new Error('Insufficient permissions to create prospects');
    }

    const prospect = new PipelineProspect(prospectData);
    prospect.created_by = userId;
    prospect.calculateLeadScore();
    
    this.prospects.set(prospect.id, prospect);
    
    // Audit trail
    await auditService.logEvent('prospect_created', {
      action: 'create',
      resource: 'pipeline_prospect',
      resourceId: prospect.id,
      details: {
        company_name: prospect.company_name,
        stage: prospect.stage,
        lead_score: prospect.lead_score,
        estimated_value: prospect.estimated_value
      },
      userId,
      component: 'pipeline_sourcing'
    });

    // Analytics tracking
    trackEvent(this.analyticsStreamId, {
      type: 'prospect_created',
      prospect_id: prospect.id,
      company_name: prospect.company_name,
      stage: prospect.stage,
      lead_score: prospect.lead_score,
      source: prospect.source,
      timestamp: Date.now()
    });

    return { success: true, data: prospect };
  }

  // Update prospect
  async updateProspect(prospectId, updates, userId) {
    if (!rbacService.hasPermission(userId, null, 'deal.edit')) {
      throw new Error('Insufficient permissions to update prospects');
    }

    const prospect = this.prospects.get(prospectId);
    if (!prospect) {
      return { success: false, error: 'Prospect not found' };
    }

    const originalStage = prospect.stage;
    Object.assign(prospect, updates);
    prospect.updated_by = userId;
    prospect.updated_date = new Date().toISOString();
    
    // Recalculate lead score if relevant fields changed
    if (updates.company_details || updates.strategic_fit) {
      prospect.calculateLeadScore();
    }

    // Track stage changes
    if (updates.stage && updates.stage !== originalStage) {
      prospect.stage_entry_date = new Date().toISOString();
      
      trackEvent(this.analyticsStreamId, {
        type: 'stage_change',
        prospect_id: prospectId,
        from_stage: originalStage,
        to_stage: updates.stage,
        days_in_previous_stage: prospect.getTimeInStage(),
        timestamp: Date.now()
      });

      await auditService.logEvent('prospect_stage_change', {
        action: 'stage_change',
        resource: 'pipeline_prospect',
        resourceId: prospectId,
        details: {
          from_stage: originalStage,
          to_stage: updates.stage,
          company_name: prospect.company_name
        },
        userId,
        component: 'pipeline_sourcing'
      });
    }

    return { success: true, data: prospect };
  }

  // Get prospects with filtering and sorting
  getProspects(filters = {}, userId = null) {
    let prospects = Array.from(this.prospects.values());

    // Apply filters
    if (filters.stage) {
      prospects = prospects.filter(p => p.stage === filters.stage);
    }
    if (filters.sector) {
      prospects = prospects.filter(p => p.sector === filters.sector);
    }
    if (filters.assigned_to) {
      prospects = prospects.filter(p => p.assigned_to === filters.assigned_to);
    }
    if (filters.lead_score_min) {
      prospects = prospects.filter(p => p.lead_score >= filters.lead_score_min);
    }
    if (filters.priority) {
      prospects = prospects.filter(p => p.priority === filters.priority);
    }
    if (filters.hot_leads_only) {
      prospects = prospects.filter(p => p.is_hot_lead);
    }
    if (filters.overdue_only) {
      prospects = prospects.filter(p => p.isOverdue());
    }

    // Sorting
    const sortBy = filters.sort_by || 'created_date';
    const sortOrder = filters.sort_order || 'desc';
    
    prospects.sort((a, b) => {
      let valueA = a[sortBy];
      let valueB = b[sortBy];
      
      if (sortBy === 'lead_score' || sortBy === 'estimated_value') {
        valueA = Number(valueA) || 0;
        valueB = Number(valueB) || 0;
      } else if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
      } else {
        return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
      }
    });

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedProspects = prospects.slice(startIndex, endIndex);

    return {
      success: true,
      data: paginatedProspects,
      meta: {
        total: prospects.length,
        page,
        limit,
        total_pages: Math.ceil(prospects.length / limit)
      }
    };
  }

  // Advance prospect to next stage
  async advanceProspect(prospectId, userId) {
    const prospect = this.prospects.get(prospectId);
    if (!prospect) {
      return { success: false, error: 'Prospect not found' };
    }

    const originalStage = prospect.stage;
    prospect.advanceStage();
    prospect.updated_by = userId;

    trackEvent(this.analyticsStreamId, {
      type: 'prospect_advanced',
      prospect_id: prospectId,
      from_stage: originalStage,
      to_stage: prospect.stage,
      timestamp: Date.now()
    });

    return { success: true, data: prospect };
  }

  // ============= BANKER COVERAGE MANAGEMENT =============

  // Create banker coverage
  async createBankerCoverage(bankerData, userId) {
    const banker = new BankerCoverage(bankerData);
    this.bankerCoverage.set(banker.id, banker);
    
    await auditService.logEvent('banker_coverage_created', {
      action: 'create',
      resource: 'banker_coverage',
      resourceId: banker.id,
      details: {
        bank_name: banker.bank_name,
        banker_name: banker.banker_name,
        coverage_sectors: banker.coverage_sectors
      },
      userId,
      component: 'pipeline_sourcing'
    });

    return { success: true, data: banker };
  }

  // Get banker coverage
  getBankerCoverage(filters = {}) {
    let bankers = Array.from(this.bankerCoverage.values());

    if (filters.sector) {
      bankers = bankers.filter(b => b.coverage_sectors.includes(filters.sector));
    }
    if (filters.active !== undefined) {
      bankers = bankers.filter(b => b.active === filters.active);
    }
    if (filters.relationship_strength) {
      bankers = bankers.filter(b => b.relationship_strength === filters.relationship_strength);
    }

    // Sort by effectiveness score
    bankers.sort((a, b) => b.getEffectivenessScore() - a.getEffectivenessScore());

    return { success: true, data: bankers };
  }

  // ============= SIGNAL INGESTION =============

  // Ingest signals from external sources
  async ingestSignals(signals, source, userId) {
    const ingestedSignals = [];
    
    for (const signalData of signals) {
      const signal = new SignalIngestion({
        ...signalData,
        source,
        ingestion_date: new Date().toISOString()
      });
      
      this.signals.set(signal.id, signal);
      ingestedSignals.push(signal);
      
      // Auto-process high-confidence signals
      if (signal.confidence_score > 0.8) {
        const prospect = signal.processToProspect();
        this.prospects.set(prospect.id, prospect);
        
        trackEvent(this.analyticsStreamId, {
          type: 'signal_auto_processed',
          signal_id: signal.id,
          prospect_id: prospect.id,
          source,
          confidence_score: signal.confidence_score,
          timestamp: Date.now()
        });
      }
    }

    await auditService.logEvent('signals_ingested', {
      action: 'bulk_create',
      resource: 'signal_ingestion',
      details: {
        source,
        count: signals.length,
        auto_processed: ingestedSignals.filter(s => s.processed).length
      },
      userId,
      component: 'pipeline_sourcing'
    });

    return { success: true, data: ingestedSignals };
  }

  // Process pending signals
  async processSignals(signalIds, userId) {
    const processedProspects = [];
    
    for (const signalId of signalIds) {
      const signal = this.signals.get(signalId);
      if (signal && !signal.processed) {
        const prospect = signal.processToProspect();
        this.prospects.set(prospect.id, prospect);
        processedProspects.push(prospect);
      }
    }

    return { success: true, data: processedProspects };
  }

  // Get unprocessed signals
  getUnprocessedSignals(filters = {}) {
    let signals = Array.from(this.signals.values()).filter(s => !s.processed);

    if (filters.source) {
      signals = signals.filter(s => s.source === filters.source);
    }
    if (filters.signal_type) {
      signals = signals.filter(s => s.signal_type === filters.signal_type);
    }
    if (filters.min_confidence) {
      signals = signals.filter(s => s.confidence_score >= filters.min_confidence);
    }

    // Sort by confidence score and date
    signals.sort((a, b) => {
      const confidenceDiff = b.confidence_score - a.confidence_score;
      if (confidenceDiff !== 0) return confidenceDiff;
      return new Date(b.ingestion_date) - new Date(a.ingestion_date);
    });

    return { success: true, data: signals };
  }

  // ============= ANALYTICS & INSIGHTS =============

  // Get pipeline analytics
  getPipelineAnalytics(timeframe = '30d') {
    const prospects = Array.from(this.prospects.values());
    const now = new Date();
    const timeframeDays = parseInt(timeframe.replace('d', ''));
    const cutoffDate = new Date(now.getTime() - (timeframeDays * 24 * 60 * 60 * 1000));

    // Stage distribution
    const stageDistribution = {};
    Object.keys(PIPELINE_STAGES).forEach(stage => {
      stageDistribution[stage] = prospects.filter(p => p.stage === stage).length;
    });

    // Conversion rates between stages
    const conversions = this.calculateStageConversions(prospects);

    // Lead sources
    const sourceDistribution = {};
    Object.keys(SIGNAL_SOURCES).forEach(source => {
      sourceDistribution[source] = prospects.filter(p => p.source === source).length;
    });

    // Average cycle time by stage
    const cycleTimes = this.calculateCycleTimes(prospects);

    // Lead quality metrics
    const qualityMetrics = {
      average_lead_score: prospects.reduce((sum, p) => sum + p.lead_score, 0) / prospects.length || 0,
      high_quality_leads: prospects.filter(p => p.lead_score >= 80).length,
      qualified_leads: prospects.filter(p => p.stage === PIPELINE_STAGES.QUALIFIED || 
        this.isAdvancedStage(p.stage)).length
    };

    // Velocity metrics
    const velocityMetrics = {
      prospects_created_this_period: prospects.filter(p => 
        new Date(p.created_date) >= cutoffDate).length,
      prospects_advanced_this_period: prospects.filter(p => 
        new Date(p.stage_entry_date) >= cutoffDate && p.stage !== PIPELINE_STAGES.RESEARCH).length,
      deals_closed_this_period: prospects.filter(p => 
        (p.stage === PIPELINE_STAGES.CLOSED_WON || p.stage === PIPELINE_STAGES.CLOSED_LOST) &&
        new Date(p.stage_entry_date) >= cutoffDate).length
    };

    return {
      success: true,
      data: {
        stage_distribution: stageDistribution,
        conversions,
        source_distribution: sourceDistribution,
        cycle_times: cycleTimes,
        quality_metrics: qualityMetrics,
        velocity_metrics: velocityMetrics,
        total_prospects: prospects.length,
        total_pipeline_value: prospects
          .filter(p => !this.isClosedStage(p.stage))
          .reduce((sum, p) => sum + (p.estimated_value || 0), 0)
      }
    };
  }

  // Calculate stage conversion rates
  calculateStageConversions(prospects) {
    const conversions = {};
    const stages = Object.keys(PIPELINE_STAGES);
    
    for (let i = 0; i < stages.length - 1; i++) {
      const currentStage = PIPELINE_STAGES[stages[i]];
      const nextStage = PIPELINE_STAGES[stages[i + 1]];
      
      const currentStageCount = prospects.filter(p => 
        p.stage === currentStage || this.hasPassedStage(p, currentStage)).length;
      const nextStageCount = prospects.filter(p => 
        this.hasPassedStage(p, nextStage)).length;
      
      conversions[`${currentStage}_to_${nextStage}`] = 
        currentStageCount > 0 ? (nextStageCount / currentStageCount) * 100 : 0;
    }
    
    return conversions;
  }

  // Calculate average cycle times
  calculateCycleTimes(prospects) {
    const cycleTimes = {};
    const stages = Object.keys(PIPELINE_STAGES);
    
    stages.forEach(stageKey => {
      const stage = PIPELINE_STAGES[stageKey];
      const stageProspects = prospects.filter(p => p.stage === stage);
      
      if (stageProspects.length > 0) {
        const avgTime = stageProspects.reduce((sum, p) => sum + p.getTimeInStage(), 0) / stageProspects.length;
        cycleTimes[stage] = Math.round(avgTime);
      } else {
        cycleTimes[stage] = 0;
      }
    });
    
    return cycleTimes;
  }

  // Helper methods
  isAdvancedStage(stage) {
    const advancedStages = [
      PIPELINE_STAGES.QUALIFIED,
      PIPELINE_STAGES.PITCHED,
      PIPELINE_STAGES.DILIGENCE,
      PIPELINE_STAGES.NEGOTIATION
    ];
    return advancedStages.includes(stage);
  }

  isClosedStage(stage) {
    return stage === PIPELINE_STAGES.CLOSED_WON || stage === PIPELINE_STAGES.CLOSED_LOST;
  }

  hasPassedStage(prospect, targetStage) {
    // This would track historical stage progression
    // For now, simplified logic based on current stage
    const currentOrder = PIPELINE_STAGE_CONFIG[prospect.stage]?.order || 0;
    const targetOrder = PIPELINE_STAGE_CONFIG[targetStage]?.order || 0;
    return currentOrder >= targetOrder;
  }

  // ============= MOCK DATA INITIALIZATION =============

  initializeMockData() {
    // Create sample prospects
    const sampleProspects = [
      {
        company_name: 'TechFlow Solutions',
        sector: 'Technology',
        subsector: 'SaaS',
        stage: PIPELINE_STAGES.QUALIFIED,
        company_details: {
          employees: 150,
          revenue: 25000000,
          growth_rate: 0.40,
          market_position: 'challenger',
          headquarters: 'Austin, TX',
          website: 'https://techflow.com'
        },
        primary_contact: {
          name: 'Sarah Johnson',
          title: 'CEO',
          email: 'sarah@techflow.com'
        },
        source: SIGNAL_SOURCES.REFERRALS,
        estimated_value: 50000000,
        priority: 'high',
        is_hot_lead: true
      },
      {
        company_name: 'GreenEnergy Dynamics',
        sector: 'Clean Energy',
        subsector: 'Solar',
        stage: PIPELINE_STAGES.ENGAGED,
        company_details: {
          employees: 75,
          revenue: 12000000,
          growth_rate: 0.60,
          market_position: 'niche',
          headquarters: 'Denver, CO'
        },
        primary_contact: {
          name: 'Michael Chen',
          title: 'CFO',
          email: 'mchen@greenenergy.com'
        },
        source: SIGNAL_SOURCES.CONFERENCES,
        estimated_value: 30000000,
        priority: 'medium'
      },
      {
        company_name: 'HealthAnalytics Pro',
        sector: 'Healthcare',
        subsector: 'Health Tech',
        stage: PIPELINE_STAGES.RESEARCH,
        company_details: {
          employees: 200,
          revenue: 45000000,
          growth_rate: 0.25,
          market_position: 'leader',
          headquarters: 'Boston, MA'
        },
        primary_contact: {
          name: 'Dr. Emily Rodriguez',
          title: 'Founder & CEO',
          email: 'erodriguez@healthanalytics.com'
        },
        source: SIGNAL_SOURCES.CRUNCHBASE,
        estimated_value: 80000000,
        priority: 'high'
      }
    ];

    sampleProspects.forEach(data => {
      const prospect = new PipelineProspect(data);
      prospect.calculateLeadScore();
      prospect.created_by = 'system';
      this.prospects.set(prospect.id, prospect);
    });

    // Create sample banker coverage
    const sampleBankers = [
      {
        bank_name: 'Goldman Sachs',
        banker_name: 'James Wilson',
        banker_title: 'Managing Director',
        banker_email: 'jwilson@gs.com',
        coverage_sectors: ['Technology', 'Healthcare'],
        coverage_regions: ['North America'],
        relationship_strength: 'strong',
        successful_deals: 8,
        total_deals_brought: 12,
        average_deal_size: 75000000
      },
      {
        bank_name: 'Morgan Stanley',
        banker_name: 'Lisa Chang',
        banker_title: 'Vice President',
        banker_email: 'lchang@morganstanley.com',
        coverage_sectors: ['Clean Energy', 'Manufacturing'],
        coverage_regions: ['North America', 'Europe'],
        relationship_strength: 'moderate',
        successful_deals: 5,
        total_deals_brought: 8,
        average_deal_size: 45000000
      }
    ];

    sampleBankers.forEach(data => {
      const banker = new BankerCoverage(data);
      this.bankerCoverage.set(banker.id, banker);
    });

    // Create sample signals
    const sampleSignals = [
      {
        source: SIGNAL_SOURCES.CRUNCHBASE,
        signal_type: 'funding_round',
        company_name: 'NextGen Robotics',
        signal_data: {
          funding_amount: 15000000,
          round_type: 'Series B',
          lead_investor: 'Accel Partners',
          company_details: {
            employees: 85,
            revenue: 8000000,
            sector: 'Technology',
            subsector: 'Robotics'
          }
        },
        confidence_score: 0.85
      },
      {
        source: SIGNAL_SOURCES.NEWS_FEEDS,
        signal_type: 'leadership_change',
        company_name: 'BioMed Innovations',
        signal_data: {
          change_type: 'new_ceo',
          new_executive: 'Dr. Robert Kim',
          previous_company: 'Pfizer',
          company_details: {
            employees: 120,
            sector: 'Healthcare',
            subsector: 'Biotechnology'
          }
        },
        confidence_score: 0.75
      }
    ];

    sampleSignals.forEach(data => {
      const signal = new SignalIngestion(data);
      this.signals.set(signal.id, signal);
    });
  }
}

// Create singleton instance
const pipelineSourcingService = new PipelineSourcingService();

export default pipelineSourcingService;
