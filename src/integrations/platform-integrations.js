// External Platform Integrations
// Phase 8: Ecosystem Integration & Intelligent Operations

import { EventEmitter } from 'events';
import { UniversalConnector } from '../integrations/universal-connector.js';

export class SalesforceIntegration extends UniversalConnector {
  constructor(config) {
    super('salesforce', config);
    this.apiVersion = 'v58.0';
    this.baseUrl = config.instanceUrl || 'https://your-instance.salesforce.com';
    this.setupSalesforceEndpoints();
  }

  setupSalesforceEndpoints() {
    this.endpoints = {
      accounts: `/services/data/${this.apiVersion}/sobjects/Account`,
      contacts: `/services/data/${this.apiVersion}/sobjects/Contact`,
      opportunities: `/services/data/${this.apiVersion}/sobjects/Opportunity`,
      leads: `/services/data/${this.apiVersion}/sobjects/Lead`,
      tasks: `/services/data/${this.apiVersion}/sobjects/Task`,
      events: `/services/data/${this.apiVersion}/sobjects/Event`,
      query: `/services/data/${this.apiVersion}/query`,
      search: `/services/data/${this.apiVersion}/search`
    };
  }

  /**
   * Sync deal data with Salesforce opportunities
   * @param {Object} dealData - Deal information from DealLab
   * @returns {Promise<Object>}
   */
  async syncDealData(dealData) {
    try {
      // Transform DealLab deal to Salesforce opportunity
      const opportunityData = this.transformDealToOpportunity(dealData);
      
      let result;
      if (dealData.salesforceId) {
        // Update existing opportunity
        result = await this.updateRecord('opportunities', dealData.salesforceId, opportunityData);
      } else {
        // Create new opportunity
        result = await this.createRecord('opportunities', opportunityData);
      }

      // Sync related contacts and accounts
      await this.syncRelatedRecords(dealData, result.id);

      return {
        success: true,
        salesforceId: result.id,
        syncedAt: new Date().toISOString(),
        recordsUpdated: await this.getUpdateCount()
      };
    } catch (error) {
      this.emit('error', { operation: 'syncDealData', error: error.message });
      throw error;
    }
  }

  /**
   * Import Salesforce opportunities into DealLab
   * @param {Object} filters - Filter criteria
   * @returns {Promise<Array>}
   */
  async importOpportunities(filters = {}) {
    try {
      const query = this.buildOpportunityQuery(filters);
      const opportunities = await this.executeQuery(query);
      
      const dealsData = [];
      for (const opp of opportunities.records) {
        const dealData = await this.transformOpportunityToDeal(opp);
        dealsData.push(dealData);
      }

      return {
        success: true,
        imported: dealsData.length,
        deals: dealsData,
        importedAt: new Date().toISOString()
      };
    } catch (error) {
      this.emit('error', { operation: 'importOpportunities', error: error.message });
      throw error;
    }
  }

  /**
   * Set up real-time sync with Salesforce
   * @param {Object} config - Sync configuration
   * @returns {Promise<Object>}
   */
  async setupRealTimeSync(config = {}) {
    try {
      // Set up Salesforce Platform Events or Change Data Capture
      const streamingConfig = {
        pushTopic: '/topic/DealLabSync',
        channel: '/data/OpportunityChangeEvent',
        replayId: -1 // Start from latest
      };

      // Subscribe to Salesforce streaming API
      await this.subscribeToChanges(streamingConfig);

      // Set up webhook endpoint for Salesforce to call
      await this.setupWebhookEndpoint('/webhooks/salesforce', this.handleSalesforceWebhook.bind(this));

      return {
        success: true,
        streamingActive: true,
        webhookUrl: `${this.config.webhookBaseUrl}/webhooks/salesforce`,
        setupAt: new Date().toISOString()
      };
    } catch (error) {
      this.emit('error', { operation: 'setupRealTimeSync', error: error.message });
      throw error;
    }
  }

  transformDealToOpportunity(dealData) {
    return {
      Name: dealData.name,
      Amount: dealData.value,
      CloseDate: dealData.expectedCloseDate,
      StageName: this.mapStageToSalesforce(dealData.stage),
      Type: dealData.type || 'New Business',
      LeadSource: 'DealLab',
      Description: dealData.description,
      CPP_Deal_ID__c: dealData.id, // Custom field to link back to DealLab
      Deal_Source__c: 'DealLab Platform',
      Last_Sync_Date__c: new Date().toISOString()
    };
  }

  async transformOpportunityToDeal(opportunity) {
    return {
      name: opportunity.Name,
      value: opportunity.Amount,
      expectedCloseDate: opportunity.CloseDate,
      stage: this.mapStageFromSalesforce(opportunity.StageName),
      type: opportunity.Type,
      description: opportunity.Description,
      salesforceId: opportunity.Id,
      lastModified: opportunity.LastModifiedDate,
      owner: opportunity.Owner?.Name,
      account: opportunity.Account?.Name,
      contacts: await this.getOpportunityContacts(opportunity.Id)
    };
  }

  mapStageToSalesforce(dealLabStage) {
    const stageMapping = {
      'sourcing': 'Prospecting',
      'initial_review': 'Qualification',
      'due_diligence': 'Needs Analysis',
      'negotiation': 'Proposal/Price Quote',
      'closing': 'Negotiation/Review',
      'closed_won': 'Closed Won',
      'closed_lost': 'Closed Lost'
    };
    return stageMapping[dealLabStage] || 'Prospecting';
  }

  mapStageFromSalesforce(salesforceStage) {
    const stageMapping = {
      'Prospecting': 'sourcing',
      'Qualification': 'initial_review',
      'Needs Analysis': 'due_diligence',
      'Proposal/Price Quote': 'negotiation',
      'Negotiation/Review': 'closing',
      'Closed Won': 'closed_won',
      'Closed Lost': 'closed_lost'
    };
    return stageMapping[salesforceStage] || 'sourcing';
  }

  buildOpportunityQuery(filters) {
    let query = `
      SELECT Id, Name, Amount, CloseDate, StageName, Type, Description,
             Owner.Name, Account.Name, LastModifiedDate, CreatedDate
      FROM Opportunity
      WHERE IsDeleted = false
    `;

    if (filters.startDate) {
      query += ` AND LastModifiedDate >= ${filters.startDate}`;
    }
    if (filters.stage) {
      query += ` AND StageName = '${filters.stage}'`;
    }
    if (filters.minAmount) {
      query += ` AND Amount >= ${filters.minAmount}`;
    }

    query += ' ORDER BY LastModifiedDate DESC';
    
    if (filters.limit) {
      query += ` LIMIT ${filters.limit}`;
    }

    return query;
  }

  async handleSalesforceWebhook(payload) {
    try {
      // Process Salesforce webhook for real-time updates
      if (payload.sobject && payload.sobject.Type === 'Opportunity') {
        const opportunity = payload.sobject;
        const dealData = await this.transformOpportunityToDeal(opportunity);
        
        // Emit event for DealLab to process
        this.emit('data:received', {
          source: 'salesforce',
          type: 'opportunity_update',
          data: dealData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      this.emit('error', { operation: 'handleSalesforceWebhook', error: error.message });
    }
  }
}

export class HubSpotIntegration extends UniversalConnector {
  constructor(config) {
    super('hubspot', config);
    this.baseUrl = 'https://api.hubapi.com';
    this.setupHubSpotEndpoints();
  }

  setupHubSpotEndpoints() {
    this.endpoints = {
      deals: '/crm/v3/objects/deals',
      contacts: '/crm/v3/objects/contacts',
      companies: '/crm/v3/objects/companies',
      pipelines: '/crm/v3/pipelines/deals',
      search: '/crm/v3/objects/deals/search'
    };
  }

  /**
   * Sync deal data with HubSpot deals
   * @param {Object} dealData - Deal information from DealLab
   * @returns {Promise<Object>}
   */
  async syncDealData(dealData) {
    try {
      const hubspotDeal = this.transformDealToHubSpot(dealData);
      
      let result;
      if (dealData.hubspotId) {
        result = await this.updateRecord('deals', dealData.hubspotId, hubspotDeal);
      } else {
        result = await this.createRecord('deals', hubspotDeal);
      }

      return {
        success: true,
        hubspotId: result.id,
        syncedAt: new Date().toISOString()
      };
    } catch (error) {
      this.emit('error', { operation: 'syncDealData', error: error.message });
      throw error;
    }
  }

  transformDealToHubSpot(dealData) {
    return {
      properties: {
        dealname: dealData.name,
        amount: dealData.value?.toString(),
        closedate: dealData.expectedCloseDate,
        dealstage: this.mapStageToHubSpot(dealData.stage),
        dealtype: dealData.type || 'newbusiness',
        description: dealData.description,
        cpp_deal_id: dealData.id,
        hs_lastmodifieddate: new Date().toISOString()
      }
    };
  }

  mapStageToHubSpot(dealLabStage) {
    const stageMapping = {
      'sourcing': 'appointmentscheduled',
      'initial_review': 'qualifiedtobuy',
      'due_diligence': 'presentationscheduled',
      'negotiation': 'decisionmakerboughtin',
      'closing': 'contractsent',
      'closed_won': 'closedwon',
      'closed_lost': 'closedlost'
    };
    return stageMapping[dealLabStage] || 'appointmentscheduled';
  }
}

export class DocuSignIntegration extends UniversalConnector {
  constructor(config) {
    super('docusign', config);
    this.baseUrl = config.baseUrl || 'https://demo.docusign.net/restapi';
    this.accountId = config.accountId;
    this.setupDocuSignEndpoints();
  }

  setupDocuSignEndpoints() {
    this.endpoints = {
      envelopes: `/v2.1/accounts/${this.accountId}/envelopes`,
      templates: `/v2.1/accounts/${this.accountId}/templates`,
      users: `/v2.1/accounts/${this.accountId}/users`
    };
  }

  /**
   * Create and send document for signature
   * @param {Object} documentData - Document information
   * @returns {Promise<Object>}
   */
  async sendForSignature(documentData) {
    try {
      const envelope = this.createEnvelope(documentData);
      const result = await this.createRecord('envelopes', envelope);
      
      // Send the envelope
      await this.updateRecord('envelopes', result.envelopeId, {
        status: 'sent'
      });

      return {
        success: true,
        envelopeId: result.envelopeId,
        status: 'sent',
        sentAt: new Date().toISOString()
      };
    } catch (error) {
      this.emit('error', { operation: 'sendForSignature', error: error.message });
      throw error;
    }
  }

  createEnvelope(documentData) {
    return {
      status: 'created',
      emailSubject: documentData.subject || 'Please sign this document',
      documents: documentData.documents.map((doc, index) => ({
        documentId: (index + 1).toString(),
        name: doc.name,
        documentBase64: doc.content
      })),
      recipients: {
        signers: documentData.signers.map((signer, index) => ({
          email: signer.email,
          name: signer.name,
          recipientId: (index + 1).toString(),
          tabs: this.generateSignatureTabs(signer.signatureFields || [])
        }))
      }
    };
  }

  generateSignatureTabs(signatureFields) {
    return {
      signHereTabs: signatureFields.map((field, index) => ({
        documentId: field.documentId || '1',
        pageNumber: field.pageNumber || '1',
        xPosition: field.x || '100',
        yPosition: field.y || '100',
        tabId: `signature_${index}`
      }))
    };
  }

  /**
   * Check envelope status
   * @param {string} envelopeId - Envelope identifier
   * @returns {Promise<Object>}
   */
  async getEnvelopeStatus(envelopeId) {
    try {
      const status = await this.getRecord('envelopes', envelopeId);
      return {
        envelopeId,
        status: status.status,
        completedAt: status.completedDateTime,
        recipients: status.recipients
      };
    } catch (error) {
      this.emit('error', { operation: 'getEnvelopeStatus', error: error.message });
      throw error;
    }
  }
}

export class SlackIntegration extends UniversalConnector {
  constructor(config) {
    super('slack', config);
    this.baseUrl = 'https://slack.com/api';
    this.setupSlackEndpoints();
  }

  setupSlackEndpoints() {
    this.endpoints = {
      messages: '/chat.postMessage',
      channels: '/conversations.list',
      users: '/users.list',
      files: '/files.upload'
    };
  }

  /**
   * Send deal notification to Slack channel
   * @param {Object} dealData - Deal information
   * @param {string} channelId - Slack channel ID
   * @returns {Promise<Object>}
   */
  async sendDealNotification(dealData, channelId) {
    try {
      const message = this.createDealMessage(dealData);
      
      const result = await this.makeRequest('POST', this.endpoints.messages, {
        channel: channelId,
        ...message
      });

      return {
        success: true,
        messageId: result.ts,
        channel: channelId,
        sentAt: new Date().toISOString()
      };
    } catch (error) {
      this.emit('error', { operation: 'sendDealNotification', error: error.message });
      throw error;
    }
  }

  createDealMessage(dealData) {
    const statusEmoji = this.getStatusEmoji(dealData.stage);
    
    return {
      text: `Deal Update: ${dealData.name}`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `${statusEmoji} Deal Update: ${dealData.name}`
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Value:* $${dealData.value?.toLocaleString() || 'TBD'}`
            },
            {
              type: 'mrkdwn',
              text: `*Stage:* ${dealData.stage}`
            },
            {
              type: 'mrkdwn',
              text: `*Expected Close:* ${dealData.expectedCloseDate || 'TBD'}`
            },
            {
              type: 'mrkdwn',
              text: `*Owner:* ${dealData.owner || 'Unassigned'}`
            }
          ]
        },
        {
          type: 'actions',
          elements: [
            {
              type: 'button',
              text: {
                type: 'plain_text',
                text: 'View in DealLab'
              },
              url: `${this.config.dealLabUrl}/deals/${dealData.id}`
            }
          ]
        }
      ]
    };
  }

  getStatusEmoji(stage) {
    const emojiMap = {
      'sourcing': '🔍',
      'initial_review': '📋',
      'due_diligence': '🔬',
      'negotiation': '🤝',
      'closing': '📝',
      'closed_won': '✅',
      'closed_lost': '❌'
    };
    return emojiMap[stage] || '📊';
  }
}

export class TeamsIntegration extends UniversalConnector {
  constructor(config) {
    super('teams', config);
    this.baseUrl = 'https://graph.microsoft.com/v1.0';
    this.setupTeamsEndpoints();
  }

  setupTeamsEndpoints() {
    this.endpoints = {
      messages: '/teams/{teamId}/channels/{channelId}/messages',
      channels: '/teams/{teamId}/channels',
      chats: '/chats'
    };
  }

  /**
   * Send deal notification to Teams channel
   * @param {Object} dealData - Deal information
   * @param {string} teamId - Teams team ID
   * @param {string} channelId - Teams channel ID
   * @returns {Promise<Object>}
   */
  async sendDealNotification(dealData, teamId, channelId) {
    try {
      const message = this.createTeamsMessage(dealData);
      const endpoint = this.endpoints.messages
        .replace('{teamId}', teamId)
        .replace('{channelId}', channelId);
      
      const result = await this.makeRequest('POST', endpoint, message);

      return {
        success: true,
        messageId: result.id,
        sentAt: new Date().toISOString()
      };
    } catch (error) {
      this.emit('error', { operation: 'sendDealNotification', error: error.message });
      throw error;
    }
  }

  createTeamsMessage(dealData) {
    return {
      body: {
        contentType: 'html',
        content: `
          <h3>Deal Update: ${dealData.name}</h3>
          <ul>
            <li><strong>Value:</strong> $${dealData.value?.toLocaleString() || 'TBD'}</li>
            <li><strong>Stage:</strong> ${dealData.stage}</li>
            <li><strong>Expected Close:</strong> ${dealData.expectedCloseDate || 'TBD'}</li>
            <li><strong>Owner:</strong> ${dealData.owner || 'Unassigned'}</li>
          </ul>
          <a href="${this.config.dealLabUrl}/deals/${dealData.id}">View in DealLab</a>
        `
      }
    };
  }
}

export class IntegrationOrchestrator {
  constructor() {
    this.integrations = new Map();
    this.workflows = new Map();
    this.eventBus = new EventEmitter();
  }

  /**
   * Register an integration
   * @param {string} name - Integration name
   * @param {UniversalConnector} integration - Integration instance
   */
  registerIntegration(name, integration) {
    this.integrations.set(name, integration);
    
    // Forward integration events
    integration.on('data:received', (data) => {
      this.eventBus.emit('integration:data', { source: name, ...data });
    });
    
    integration.on('error', (error) => {
      this.eventBus.emit('integration:error', { source: name, ...error });
    });
  }

  /**
   * Create automated workflow
   * @param {Object} workflow - Workflow configuration
   * @returns {string} Workflow ID
   */
  createWorkflow(workflow) {
    const workflowId = `workflow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    this.workflows.set(workflowId, {
      ...workflow,
      id: workflowId,
      active: true,
      createdAt: new Date().toISOString()
    });
    
    // Set up workflow triggers
    this.setupWorkflowTriggers(workflowId, workflow);
    
    return workflowId;
  }

  /**
   * Execute workflow
   * @param {string} workflowId - Workflow identifier
   * @param {Object} data - Trigger data
   * @returns {Promise<Object>}
   */
  async executeWorkflow(workflowId, data) {
    const workflow = this.workflows.get(workflowId);
    if (!workflow || !workflow.active) {
      throw new Error(`Workflow ${workflowId} not found or inactive`);
    }

    const results = [];
    
    for (const step of workflow.steps) {
      try {
        const result = await this.executeWorkflowStep(step, data);
        results.push(result);
        
        // Update data for next step
        if (result.data) {
          data = { ...data, ...result.data };
        }
      } catch (error) {
        this.eventBus.emit('workflow:error', {
          workflowId,
          step: step.name,
          error: error.message
        });
        
        if (step.continueOnError !== true) {
          throw error;
        }
      }
    }

    return {
      workflowId,
      success: true,
      results,
      executedAt: new Date().toISOString()
    };
  }

  async executeWorkflowStep(step, data) {
    const integration = this.integrations.get(step.integration);
    if (!integration) {
      throw new Error(`Integration ${step.integration} not found`);
    }

    // Execute the step based on action type
    switch (step.action) {
      case 'sync_data':
        return await integration.syncDealData(data);
      case 'send_notification':
        return await integration.sendDealNotification(data, step.parameters.channel);
      case 'create_document':
        return await integration.sendForSignature(data);
      default:
        throw new Error(`Unknown workflow action: ${step.action}`);
    }
  }

  setupWorkflowTriggers(workflowId, workflow) {
    for (const trigger of workflow.triggers) {
      this.eventBus.on(trigger.event, async (data) => {
        if (this.evaluateTriggerCondition(trigger.condition, data)) {
          try {
            await this.executeWorkflow(workflowId, data);
          } catch (error) {
            this.eventBus.emit('workflow:error', {
              workflowId,
              trigger: trigger.event,
              error: error.message
            });
          }
        }
      });
    }
  }

  evaluateTriggerCondition(condition, data) {
    if (!condition) return true;
    
    // Simple condition evaluation
    // In a real implementation, this would be more sophisticated
    for (const [key, value] of Object.entries(condition)) {
      if (data[key] !== value) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Get integration status
   * @returns {Promise<Object>}
   */
  async getIntegrationStatus() {
    const status = {};
    
    for (const [name, integration] of this.integrations.entries()) {
      try {
        const health = await integration.healthCheck();
        status[name] = {
          connected: health.connected,
          lastSync: health.lastSync,
          status: 'healthy'
        };
      } catch (error) {
        status[name] = {
          connected: false,
          status: 'error',
          error: error.message
        };
      }
    }
    
    return status;
  }
}

const PlatformIntegrations = {
  SalesforceIntegration,
  HubSpotIntegration,
  DocuSignIntegration,
  SlackIntegration,
  TeamsIntegration,
  IntegrationOrchestrator
};

export default PlatformIntegrations;
