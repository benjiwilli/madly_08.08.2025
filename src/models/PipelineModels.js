/**
 * Pipeline & Sourcing Hub - Core Data Models
 * Foundational data structures for deal sourcing, pipeline management, and relationship tracking
 */

import { v4 as uuidv4 } from 'uuid';

// Pipeline Stage Definitions
export const PIPELINE_STAGES = {
  RESEARCH: 'research',
  OUTREACH: 'outreach', 
  ENGAGED: 'engaged',
  QUALIFIED: 'qualified',
  PITCHED: 'pitched',
  DILIGENCE: 'diligence',
  NEGOTIATION: 'negotiation',
  CLOSED_WON: 'closed_won',
  CLOSED_LOST: 'closed_lost'
};

export const PIPELINE_STAGE_CONFIG = {
  [PIPELINE_STAGES.RESEARCH]: {
    name: 'Research',
    description: 'Target identification and research',
    order: 1,
    color: '#6B7280',
    expectedDuration: 7, // days
    requiredFields: ['company_name', 'sector', 'stage']
  },
  [PIPELINE_STAGES.OUTREACH]: {
    name: 'Outreach',
    description: 'Initial contact and engagement',
    order: 2,
    color: '#3B82F6',
    expectedDuration: 14,
    requiredFields: ['primary_contact', 'contact_method', 'outreach_date']
  },
  [PIPELINE_STAGES.ENGAGED]: {
    name: 'Engaged',
    description: 'Active dialogue established',
    order: 3,
    color: '#8B5CF6',
    expectedDuration: 21,
    requiredFields: ['engagement_level', 'next_action']
  },
  [PIPELINE_STAGES.QUALIFIED]: {
    name: 'Qualified',
    description: 'Opportunity qualified and validated',
    order: 4,
    color: '#10B981',
    expectedDuration: 30,
    requiredFields: ['qualification_score', 'estimated_value', 'timeline']
  },
  [PIPELINE_STAGES.PITCHED]: {
    name: 'Pitched',
    description: 'Formal proposal presented',
    order: 5,
    color: '#F59E0B',
    expectedDuration: 45,
    requiredFields: ['pitch_date', 'decision_timeline']
  },
  [PIPELINE_STAGES.DILIGENCE]: {
    name: 'Due Diligence',
    description: 'Due diligence process initiated',
    order: 6,
    color: '#EF4444',
    expectedDuration: 60,
    requiredFields: ['nda_signed', 'data_room_access']
  },
  [PIPELINE_STAGES.NEGOTIATION]: {
    name: 'Negotiation',
    description: 'Term sheet negotiation',
    order: 7,
    color: '#DC2626',
    expectedDuration: 30,
    requiredFields: ['term_sheet_status', 'key_terms']
  },
  [PIPELINE_STAGES.CLOSED_WON]: {
    name: 'Closed Won',
    description: 'Deal successfully closed',
    order: 8,
    color: '#059669',
    expectedDuration: 0,
    requiredFields: ['close_date', 'final_value']
  },
  [PIPELINE_STAGES.CLOSED_LOST]: {
    name: 'Closed Lost',
    description: 'Deal lost or terminated',
    order: 9,
    color: '#9CA3AF',
    expectedDuration: 0,
    requiredFields: ['loss_reason', 'lessons_learned']
  }
};

// Lead Scoring Criteria
export const LEAD_SCORING_CRITERIA = {
  COMPANY_SIZE: {
    weight: 0.2,
    thresholds: {
      enterprise: { min: 1000, score: 100 }, // 1000+ employees
      midmarket: { min: 100, max: 999, score: 80 },
      smallbusiness: { min: 10, max: 99, score: 60 },
      startup: { min: 1, max: 9, score: 40 }
    }
  },
  REVENUE: {
    weight: 0.25,
    thresholds: {
      large: { min: 100000000, score: 100 }, // $100M+
      medium: { min: 10000000, max: 99999999, score: 80 },
      small: { min: 1000000, max: 9999999, score: 60 },
      startup: { min: 0, max: 999999, score: 40 }
    }
  },
  GROWTH_RATE: {
    weight: 0.15,
    thresholds: {
      hypergrowth: { min: 0.5, score: 100 }, // 50%+ growth
      fastgrowth: { min: 0.25, max: 0.49, score: 80 },
      moderate: { min: 0.1, max: 0.24, score: 60 },
      stable: { min: 0, max: 0.09, score: 40 },
      declining: { max: -0.01, score: 20 }
    }
  },
  MARKET_POSITION: {
    weight: 0.15,
    thresholds: {
      leader: { score: 100 },
      challenger: { score: 80 },
      follower: { score: 60 },
      niche: { score: 70 }
    }
  },
  STRATEGIC_FIT: {
    weight: 0.25,
    thresholds: {
      perfect: { score: 100 },
      strong: { score: 80 },
      moderate: { score: 60 },
      weak: { score: 40 },
      poor: { score: 20 }
    }
  }
};

// Signal Sources
export const SIGNAL_SOURCES = {
  CRUNCHBASE: 'crunchbase',
  ZOOMINFO: 'zoominfo',
  PITCHBOOK: 'pitchbook',
  NEWS_FEEDS: 'news_feeds',
  LINKEDIN: 'linkedin',
  FINANCIAL_FILINGS: 'financial_filings',
  INDUSTRY_REPORTS: 'industry_reports',
  REFERRALS: 'referrals',
  CONFERENCES: 'conferences',
  MANUAL_RESEARCH: 'manual_research'
};

// Relationship Types
export const RELATIONSHIP_TYPES = {
  DIRECT: 'direct',
  WARM_INTRO: 'warm_intro',
  COLD_OUTREACH: 'cold_outreach',
  REFERRAL: 'referral',
  EVENT_CONNECTION: 'event_connection',
  EXISTING_RELATIONSHIP: 'existing_relationship'
};

// Contact Methods
export const CONTACT_METHODS = {
  EMAIL: 'email',
  PHONE: 'phone',
  LINKEDIN: 'linkedin',
  IN_PERSON: 'in_person',
  VIDEO_CALL: 'video_call',
  REFERRAL: 'referral'
};

// Data Models
export class PipelineProspect {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.company_name = data.company_name || '';
    this.sector = data.sector || '';
    this.subsector = data.subsector || '';
    this.stage = data.stage || PIPELINE_STAGES.RESEARCH;
    this.lead_score = data.lead_score || 0;
    this.estimated_value = data.estimated_value || 0;
    this.currency = data.currency || 'USD';
    
    // Company details
    this.company_details = {
      employees: data.company_details?.employees || 0,
      revenue: data.company_details?.revenue || 0,
      growth_rate: data.company_details?.growth_rate || 0,
      market_position: data.company_details?.market_position || '',
      headquarters: data.company_details?.headquarters || '',
      founded: data.company_details?.founded || null,
      website: data.company_details?.website || '',
      description: data.company_details?.description || ''
    };
    
    // Primary contact
    this.primary_contact = {
      name: data.primary_contact?.name || '',
      title: data.primary_contact?.title || '',
      email: data.primary_contact?.email || '',
      phone: data.primary_contact?.phone || '',
      linkedin: data.primary_contact?.linkedin || ''
    };
    
    // Pipeline tracking
    this.source = data.source || SIGNAL_SOURCES.MANUAL_RESEARCH;
    this.relationship_type = data.relationship_type || RELATIONSHIP_TYPES.COLD_OUTREACH;
    this.contact_method = data.contact_method || CONTACT_METHODS.EMAIL;
    this.banker_coverage = data.banker_coverage || null;
    this.assigned_to = data.assigned_to || null;
    
    // Dates and timeline
    this.created_date = data.created_date || new Date().toISOString();
    this.last_contact_date = data.last_contact_date || null;
    this.next_action_date = data.next_action_date || null;
    this.stage_entry_date = data.stage_entry_date || new Date().toISOString();
    this.expected_close_date = data.expected_close_date || null;
    
    // Engagement tracking
    this.engagement_level = data.engagement_level || 'low'; // low, medium, high
    this.last_interaction = data.last_interaction || null;
    this.interaction_count = data.interaction_count || 0;
    this.response_rate = data.response_rate || 0;
    
    // Notes and flags
    this.notes = data.notes || [];
    this.tags = data.tags || [];
    this.priority = data.priority || 'medium'; // low, medium, high, urgent
    this.is_hot_lead = data.is_hot_lead || false;
    this.confidential = data.confidential || false;
    
    // Audit fields
    this.created_by = data.created_by || null;
    this.updated_by = data.updated_by || null;
    this.updated_date = data.updated_date || new Date().toISOString();
  }

  // Calculate lead score based on criteria
  calculateLeadScore() {
    let totalScore = 0;
    
    // Company size scoring
    const sizeScore = this.getCompanySizeScore(this.company_details.employees);
    totalScore += sizeScore * LEAD_SCORING_CRITERIA.COMPANY_SIZE.weight;
    
    // Revenue scoring  
    const revenueScore = this.getRevenueScore(this.company_details.revenue);
    totalScore += revenueScore * LEAD_SCORING_CRITERIA.REVENUE.weight;
    
    // Growth rate scoring
    const growthScore = this.getGrowthScore(this.company_details.growth_rate);
    totalScore += growthScore * LEAD_SCORING_CRITERIA.GROWTH_RATE.weight;
    
    // Market position scoring
    const marketScore = this.getMarketPositionScore(this.company_details.market_position);
    totalScore += marketScore * LEAD_SCORING_CRITERIA.MARKET_POSITION.weight;
    
    // Strategic fit would be determined by business logic
    const strategicScore = this.getStrategicFitScore();
    totalScore += strategicScore * LEAD_SCORING_CRITERIA.STRATEGIC_FIT.weight;
    
    this.lead_score = Math.round(totalScore);
    return this.lead_score;
  }

  getCompanySizeScore(employees) {
    const criteria = LEAD_SCORING_CRITERIA.COMPANY_SIZE.thresholds;
    
    if (employees >= criteria.enterprise.min) return criteria.enterprise.score;
    if (employees >= criteria.midmarket.min && employees <= criteria.midmarket.max) return criteria.midmarket.score;
    if (employees >= criteria.smallbusiness.min && employees <= criteria.smallbusiness.max) return criteria.smallbusiness.score;
    return criteria.startup.score;
  }

  getRevenueScore(revenue) {
    const criteria = LEAD_SCORING_CRITERIA.REVENUE.thresholds;
    
    if (revenue >= criteria.large.min) return criteria.large.score;
    if (revenue >= criteria.medium.min && revenue <= criteria.medium.max) return criteria.medium.score;
    if (revenue >= criteria.small.min && revenue <= criteria.small.max) return criteria.small.score;
    return criteria.startup.score;
  }

  getGrowthScore(growthRate) {
    const criteria = LEAD_SCORING_CRITERIA.GROWTH_RATE.thresholds;
    
    if (growthRate >= criteria.hypergrowth.min) return criteria.hypergrowth.score;
    if (growthRate >= criteria.fastgrowth.min && growthRate <= criteria.fastgrowth.max) return criteria.fastgrowth.score;
    if (growthRate >= criteria.moderate.min && growthRate <= criteria.moderate.max) return criteria.moderate.score;
    if (growthRate >= criteria.stable.min && growthRate <= criteria.stable.max) return criteria.stable.score;
    return criteria.declining.score;
  }

  getMarketPositionScore(position) {
    const criteria = LEAD_SCORING_CRITERIA.MARKET_POSITION.thresholds;
    return criteria[position?.toLowerCase()]?.score || 50;
  }

  getStrategicFitScore() {
    // This would be implemented based on specific business criteria
    // For now, return a default moderate score
    return LEAD_SCORING_CRITERIA.STRATEGIC_FIT.thresholds.moderate.score;
  }

  // Move to next stage
  advanceStage() {
    const currentOrder = PIPELINE_STAGE_CONFIG[this.stage].order;
    const nextStage = Object.entries(PIPELINE_STAGE_CONFIG)
      .find(([_, config]) => config.order === currentOrder + 1);
    
    if (nextStage) {
      this.stage = nextStage[0];
      this.stage_entry_date = new Date().toISOString();
      this.updated_date = new Date().toISOString();
    }
  }

  // Add interaction
  addInteraction(interaction) {
    this.interaction_count++;
    this.last_interaction = interaction;
    this.last_contact_date = new Date().toISOString();
    this.updated_date = new Date().toISOString();
    
    // Update engagement level based on interaction
    if (interaction.response && interaction.positive_response) {
      this.engagement_level = this.interaction_count > 3 ? 'high' : 'medium';
    }
  }

  // Add note
  addNote(note, author) {
    this.notes.push({
      id: uuidv4(),
      content: note,
      author,
      timestamp: new Date().toISOString()
    });
    this.updated_date = new Date().toISOString();
  }

  // Get time in current stage
  getTimeInStage() {
    const stageEntry = new Date(this.stage_entry_date);
    const now = new Date();
    return Math.floor((now - stageEntry) / (1000 * 60 * 60 * 24)); // days
  }

  // Check if overdue
  isOverdue() {
    const timeInStage = this.getTimeInStage();
    const expectedDuration = PIPELINE_STAGE_CONFIG[this.stage].expectedDuration;
    return timeInStage > expectedDuration;
  }

  // Export to deal format for Deal Intake Wizard
  toDealFormat() {
    return {
      company_name: this.company_name,
      sector: this.sector,
      subsector: this.subsector,
      estimated_value: this.estimated_value,
      currency: this.currency,
      description: this.company_details.description,
      website: this.company_details.website,
      employees: this.company_details.employees,
      revenue: this.company_details.revenue,
      headquarters: this.company_details.headquarters,
      primary_contact: this.primary_contact,
      source: 'pipeline',
      pipeline_prospect_id: this.id
    };
  }
}

export class BankerCoverage {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.bank_name = data.bank_name || '';
    this.banker_name = data.banker_name || '';
    this.banker_title = data.banker_title || '';
    this.banker_email = data.banker_email || '';
    this.banker_phone = data.banker_phone || '';
    this.coverage_sectors = data.coverage_sectors || [];
    this.coverage_regions = data.coverage_regions || [];
    this.relationship_strength = data.relationship_strength || 'new'; // new, weak, moderate, strong
    this.last_interaction_date = data.last_interaction_date || null;
    this.successful_deals = data.successful_deals || 0;
    this.total_deals_brought = data.total_deals_brought || 0;
    this.average_deal_size = data.average_deal_size || 0;
    this.notes = data.notes || [];
    this.active = data.active !== false;
    this.created_date = data.created_date || new Date().toISOString();
    this.updated_date = data.updated_date || new Date().toISOString();
  }

  // Calculate banker effectiveness score
  getEffectivenessScore() {
    const successRate = this.total_deals_brought > 0 ? 
      (this.successful_deals / this.total_deals_brought) : 0;
    
    const relationshipMultiplier = {
      'new': 0.5,
      'weak': 0.7,
      'moderate': 0.85,
      'strong': 1.0
    }[this.relationship_strength] || 0.5;

    const dealSizeScore = Math.min(this.average_deal_size / 50000000, 1); // Normalize to $50M
    
    return Math.round((successRate * 0.4 + relationshipMultiplier * 0.4 + dealSizeScore * 0.2) * 100);
  }
}

export class SignalIngestion {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.source = data.source || '';
    this.signal_type = data.signal_type || ''; // funding, acquisition, ipo, leadership_change, etc.
    this.company_name = data.company_name || '';
    this.signal_data = data.signal_data || {};
    this.confidence_score = data.confidence_score || 0;
    this.processed = data.processed || false;
    this.created_prospect = data.created_prospect || false;
    this.prospect_id = data.prospect_id || null;
    this.ingestion_date = data.ingestion_date || new Date().toISOString();
    this.processed_date = data.processed_date || null;
  }

  // Process signal into prospect
  processToProspect() {
    const prospect = new PipelineProspect({
      company_name: this.company_name,
      source: this.source,
      company_details: {
        ...this.signal_data.company_details
      },
      notes: [{
        id: uuidv4(),
        content: `Created from ${this.source} signal: ${this.signal_type}`,
        author: 'system',
        timestamp: new Date().toISOString()
      }]
    });

    prospect.calculateLeadScore();
    
    this.processed = true;
    this.created_prospect = true;
    this.prospect_id = prospect.id;
    this.processed_date = new Date().toISOString();
    
    return prospect;
  }
}
