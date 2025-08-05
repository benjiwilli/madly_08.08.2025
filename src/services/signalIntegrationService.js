/**
 * Signal Integration Service
 * Handles external data source integrations for automated prospect signal ingestion
 * Supports Crunchbase, ZoomInfo, and other market intelligence platforms
 */

import { auditService } from '../utils/auditService';
import { analytics } from '../utils/analytics';
import { integrations } from '../utils/integrations';
import pipelineSourcingService from './pipelineSourcingService';
import { SignalIngestion, PipelineProspect } from '../models/PipelineModels';

class SignalIntegrationService {
  constructor() {
    this.connectors = new Map();
    this.processingQueue = [];
    this.isProcessing = false;
    this.rateLimits = new Map();
    this.initializeConnectors();
  }

  /**
   * Initialize external data connectors
   */
  initializeConnectors() {
    // Crunchbase connector
    this.connectors.set('crunchbase', {
      name: 'Crunchbase',
      baseUrl: 'https://api.crunchbase.com/api/v4',
      rateLimitPerHour: 200,
      enabled: true,
      apiKey: process.env.CRUNCHBASE_API_KEY || 'demo_key',
      endpoints: {
        organizations: '/entities/organizations',
        funding_rounds: '/entities/funding_rounds',
        investors: '/entities/investors',
        people: '/entities/people'
      }
    });

    // ZoomInfo connector
    this.connectors.set('zoominfo', {
      name: 'ZoomInfo',
      baseUrl: 'https://api.zoominfo.com/lookup',
      rateLimitPerHour: 1000,
      enabled: true,
      apiKey: process.env.ZOOMINFO_API_KEY || 'demo_key',
      endpoints: {
        companies: '/company',
        contacts: '/person',
        intent: '/intent',
        technographics: '/technographics'
      }
    });

    // PitchBook connector
    this.connectors.set('pitchbook', {
      name: 'PitchBook',
      baseUrl: 'https://api.pitchbook.com/v1',
      rateLimitPerHour: 500,
      enabled: false, // Requires enterprise license
      apiKey: process.env.PITCHBOOK_API_KEY || '',
      endpoints: {
        companies: '/companies',
        deals: '/deals',
        funds: '/funds',
        investors: '/investors'
      }
    });

    // Internal signals connector
    this.connectors.set('internal', {
      name: 'Internal Signals',
      enabled: true,
      sources: ['email_tracking', 'website_activity', 'content_engagement', 'social_signals']
    });
  }

  /**
   * Ingest signals from all configured sources
   */
  async ingestSignals(filters = {}) {
    try {
      auditService.logActivity('signal_ingestion_started', {
        timestamp: new Date().toISOString(),
        filters,
        user: 'system'
      });

      const results = {
        success: true,
        signals_processed: 0,
        prospects_created: 0,
        prospects_updated: 0,
        errors: []
      };

      // Process each enabled connector
      for (const [connectorId, connector] of this.connectors) {
        if (!connector.enabled) continue;

        try {
          const connectorResults = await this.processConnector(connectorId, filters);
          results.signals_processed += connectorResults.signals_processed;
          results.prospects_created += connectorResults.prospects_created;
          results.prospects_updated += connectorResults.prospects_updated;
        } catch (error) {
          console.error(`Error processing connector ${connectorId}:`, error);
          results.errors.push({
            connector: connectorId,
            error: error.message
          });
        }
      }

      // Log analytics
      analytics.trackEvent('signal_ingestion_completed', {
        results,
        duration: Date.now() - Date.now(), // Will be calculated properly
        timestamp: new Date().toISOString()
      });

      return results;
    } catch (error) {
      console.error('Signal ingestion failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Process signals from a specific connector
   */
  async processConnector(connectorId, filters) {
    const connector = this.connectors.get(connectorId);
    if (!connector) {
      throw new Error(`Connector ${connectorId} not found`);
    }

    switch (connectorId) {
      case 'crunchbase':
        return await this.processCrunchbaseSignals(connector, filters);
      case 'zoominfo':
        return await this.processZoomInfoSignals(connector, filters);
      case 'pitchbook':
        return await this.processPitchBookSignals(connector, filters);
      case 'internal':
        return await this.processInternalSignals(connector, filters);
      default:
        throw new Error(`Unknown connector: ${connectorId}`);
    }
  }

  /**
   * Process Crunchbase signals
   */
  async processCrunchbaseSignals(connector, filters) {
    const results = {
      signals_processed: 0,
      prospects_created: 0,
      prospects_updated: 0
    };

    try {
      // Mock API call for demo - in production this would be real API calls
      const mockSignals = this.generateMockCrunchbaseSignals(filters);
      
      for (const signal of mockSignals) {
        const signalIngestion = new SignalIngestion({
          id: `cb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          source: 'crunchbase',
          signal_type: signal.type,
          company_name: signal.company_name,
          signal_data: signal.data,
          confidence_score: signal.confidence_score,
          timestamp: new Date().toISOString()
        });

        // Process the signal
        const processResult = await this.processSignal(signalIngestion);
        if (processResult.success) {
          results.signals_processed++;
          if (processResult.action === 'created') {
            results.prospects_created++;
          } else if (processResult.action === 'updated') {
            results.prospects_updated++;
          }
        }
      }

      return results;
    } catch (error) {
      console.error('Crunchbase signal processing failed:', error);
      throw error;
    }
  }

  /**
   * Process ZoomInfo signals
   */
  async processZoomInfoSignals(connector, filters) {
    const results = {
      signals_processed: 0,
      prospects_created: 0,
      prospects_updated: 0
    };

    try {
      // Mock API call for demo
      const mockSignals = this.generateMockZoomInfoSignals(filters);
      
      for (const signal of mockSignals) {
        const signalIngestion = new SignalIngestion({
          id: `zi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          source: 'zoominfo',
          signal_type: signal.type,
          company_name: signal.company_name,
          signal_data: signal.data,
          confidence_score: signal.confidence_score,
          timestamp: new Date().toISOString()
        });

        const processResult = await this.processSignal(signalIngestion);
        if (processResult.success) {
          results.signals_processed++;
          if (processResult.action === 'created') {
            results.prospects_created++;
          } else if (processResult.action === 'updated') {
            results.prospects_updated++;
          }
        }
      }

      return results;
    } catch (error) {
      console.error('ZoomInfo signal processing failed:', error);
      throw error;
    }
  }

  /**
   * Process PitchBook signals
   */
  async processPitchBookSignals(connector, filters) {
    // PitchBook integration placeholder
    return {
      signals_processed: 0,
      prospects_created: 0,
      prospects_updated: 0
    };
  }

  /**
   * Process internal signals
   */
  async processInternalSignals(connector, filters) {
    const results = {
      signals_processed: 0,
      prospects_created: 0,
      prospects_updated: 0
    };

    try {
      // Generate internal signals from various sources
      const internalSignals = this.generateMockInternalSignals(filters);
      
      for (const signal of internalSignals) {
        const signalIngestion = new SignalIngestion({
          id: `int_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          source: 'internal',
          signal_type: signal.type,
          company_name: signal.company_name,
          signal_data: signal.data,
          confidence_score: signal.confidence_score,
          timestamp: new Date().toISOString()
        });

        const processResult = await this.processSignal(signalIngestion);
        if (processResult.success) {
          results.signals_processed++;
          if (processResult.action === 'created') {
            results.prospects_created++;
          } else if (processResult.action === 'updated') {
            results.prospects_updated++;
          }
        }
      }

      return results;
    } catch (error) {
      console.error('Internal signal processing failed:', error);
      throw error;
    }
  }

  /**
   * Process individual signal and create/update prospects
   */
  async processSignal(signalIngestion) {
    try {
      // Check if prospect already exists
      const existingProspects = pipelineSourcingService.getProspects({
        company_name: signalIngestion.company_name
      });

      let prospect;
      let action;

      if (existingProspects.success && existingProspects.data.length > 0) {
        // Update existing prospect
        prospect = existingProspects.data[0];
        prospect.addSignal(signalIngestion);
        prospect.recalculateScore();
        action = 'updated';
      } else {
        // Create new prospect from signal
        prospect = this.createProspectFromSignal(signalIngestion);
        action = 'created';
      }

      // Save prospect (in production, this would persist to database)
      const saveResult = pipelineSourcingService.createProspect(prospect);
      
      if (saveResult.success) {
        // Log audit trail
        auditService.logActivity('signal_processed', {
          signal_id: signalIngestion.id,
          prospect_id: prospect.id,
          action,
          timestamp: new Date().toISOString()
        });

        return {
          success: true,
          action,
          prospect_id: prospect.id
        };
      } else {
        throw new Error('Failed to save prospect');
      }
    } catch (error) {
      console.error('Signal processing failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create prospect from signal data
   */
  createProspectFromSignal(signal) {
    const prospectData = {
      id: `prospect_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      company_name: signal.company_name,
      sector: signal.signal_data.sector || 'Unknown',
      subsector: signal.signal_data.subsector || 'Unknown',
      stage: 'lead_generation',
      estimated_value: signal.signal_data.estimated_value || 0,
      currency: 'USD',
      probability: 0.1,
      expected_close_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      priority: signal.confidence_score > 80 ? 'high' : signal.confidence_score > 60 ? 'medium' : 'low',
      lead_source: signal.source,
      contact_info: signal.signal_data.contact_info || {},
      financials: signal.signal_data.financials || {},
      signals: [signal],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const prospect = new PipelineProspect(prospectData);
    prospect.calculateLeadScore();
    
    return prospect;
  }

  /**
   * Generate mock Crunchbase signals for demo
   */
  generateMockCrunchbaseSignals(filters) {
    const sectors = ['Technology', 'Healthcare', 'Financial Services', 'Manufacturing', 'Retail'];
    const signalTypes = ['funding_round', 'acquisition_announced', 'ipo_filed', 'executive_change', 'product_launch'];
    
    const signals = [];
    const count = Math.floor(Math.random() * 10) + 5;

    for (let i = 0; i < count; i++) {
      const sector = sectors[Math.floor(Math.random() * sectors.length)];
      const signalType = signalTypes[Math.floor(Math.random() * signalTypes.length)];
      
      signals.push({
        type: signalType,
        company_name: `${sector} Corp ${i + 1}`,
        confidence_score: Math.floor(Math.random() * 40) + 60,
        data: {
          sector,
          subsector: `${sector} Subsector`,
          estimated_value: Math.floor(Math.random() * 500000000) + 10000000,
          funding_amount: signalType === 'funding_round' ? Math.floor(Math.random() * 100000000) + 5000000 : null,
          description: `${signalType.replace('_', ' ')} signal detected for ${sector} company`,
          source_url: `https://crunchbase.com/organization/company-${i + 1}`,
          financials: {
            revenue: Math.floor(Math.random() * 100000000) + 10000000,
            growth_rate: Math.floor(Math.random() * 50) + 10,
            employee_count: Math.floor(Math.random() * 1000) + 50
          }
        }
      });
    }

    return signals;
  }

  /**
   * Generate mock ZoomInfo signals for demo
   */
  generateMockZoomInfoSignals(filters) {
    const industries = ['Software', 'Biotech', 'Fintech', 'E-commerce', 'SaaS'];
    const signalTypes = ['technology_adoption', 'hiring_surge', 'leadership_change', 'expansion_plans', 'partnership_announced'];
    
    const signals = [];
    const count = Math.floor(Math.random() * 8) + 3;

    for (let i = 0; i < count; i++) {
      const industry = industries[Math.floor(Math.random() * industries.length)];
      const signalType = signalTypes[Math.floor(Math.random() * signalTypes.length)];
      
      signals.push({
        type: signalType,
        company_name: `${industry} Solutions ${i + 1}`,
        confidence_score: Math.floor(Math.random() * 30) + 70,
        data: {
          sector: industry,
          subsector: `${industry} Solutions`,
          estimated_value: Math.floor(Math.random() * 200000000) + 5000000,
          intent_score: Math.floor(Math.random() * 100),
          technographics: ['Salesforce', 'AWS', 'Microsoft 365'],
          contact_info: {
            decision_makers: Math.floor(Math.random() * 5) + 2,
            key_contacts: [`contact${i}@${industry.toLowerCase()}solutions.com`]
          },
          financials: {
            estimated_revenue: Math.floor(Math.random() * 50000000) + 5000000,
            employee_count: Math.floor(Math.random() * 500) + 25,
            growth_indicators: ['hiring', 'expansion', 'funding']
          }
        }
      });
    }

    return signals;
  }

  /**
   * Generate mock internal signals for demo
   */
  generateMockInternalSignals(filters) {
    const companies = ['InnovaTech Systems', 'GrowthCorp Partners', 'NextGen Industries', 'ScaleSoft Inc', 'VentureNext LLC'];
    const signalTypes = ['website_visit', 'content_download', 'email_engagement', 'social_interaction', 'referral'];
    
    const signals = [];
    const count = Math.floor(Math.random() * 6) + 2;

    for (let i = 0; i < count; i++) {
      const company = companies[Math.floor(Math.random() * companies.length)];
      const signalType = signalTypes[Math.floor(Math.random() * signalTypes.length)];
      
      signals.push({
        type: signalType,
        company_name: company,
        confidence_score: Math.floor(Math.random() * 20) + 50,
        data: {
          sector: 'Technology',
          subsector: 'Software',
          engagement_score: Math.floor(Math.random() * 100),
          activity_details: {
            page_views: Math.floor(Math.random() * 20) + 1,
            session_duration: Math.floor(Math.random() * 600) + 60,
            content_consumed: ['whitepaper', 'case_study', 'webinar'],
            email_opens: Math.floor(Math.random() * 5) + 1
          },
          contact_info: {
            email: `contact@${company.toLowerCase().replace(/\s+/g, '')}.com`,
            linkedin_activity: true
          }
        }
      });
    }

    return signals;
  }

  /**
   * Get signal ingestion statistics
   */
  getIngestionStats(timeframe = '30d') {
    try {
      // Mock statistics for demo
      const stats = {
        total_signals: Math.floor(Math.random() * 1000) + 500,
        prospects_created: Math.floor(Math.random() * 50) + 25,
        prospects_updated: Math.floor(Math.random() * 100) + 50,
        source_breakdown: {
          crunchbase: Math.floor(Math.random() * 200) + 100,
          zoominfo: Math.floor(Math.random() * 300) + 150,
          internal: Math.floor(Math.random() * 150) + 75,
          pitchbook: 0
        },
        signal_types: {
          funding_round: Math.floor(Math.random() * 50) + 20,
          technology_adoption: Math.floor(Math.random() * 80) + 40,
          hiring_surge: Math.floor(Math.random() * 60) + 30,
          website_visit: Math.floor(Math.random() * 200) + 100,
          executive_change: Math.floor(Math.random() * 30) + 15
        },
        quality_metrics: {
          average_confidence: Math.floor(Math.random() * 20) + 70,
          conversion_rate: Math.floor(Math.random() * 15) + 10,
          false_positive_rate: Math.floor(Math.random() * 5) + 2
        }
      };

      return {
        success: true,
        data: stats,
        timeframe
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Configure connector settings
   */
  configureConnector(connectorId, settings) {
    try {
      const connector = this.connectors.get(connectorId);
      if (!connector) {
        throw new Error(`Connector ${connectorId} not found`);
      }

      // Update connector settings
      Object.assign(connector, settings);
      this.connectors.set(connectorId, connector);

      auditService.logActivity('connector_configured', {
        connector: connectorId,
        settings: Object.keys(settings),
        timestamp: new Date().toISOString()
      });

      return {
        success: true,
        connector: connectorId,
        settings
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get all configured connectors
   */
  getConnectors() {
    const connectorsArray = Array.from(this.connectors.entries()).map(([id, connector]) => ({
      id,
      ...connector,
      // Don't expose API keys
      apiKey: connector.apiKey ? '***' : null
    }));

    return {
      success: true,
      data: connectorsArray
    };
  }
}

export default new SignalIntegrationService();
