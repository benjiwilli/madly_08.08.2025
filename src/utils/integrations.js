/**
 * Third-party Integrations for mad lab
 * CRM, financial data, document management, and communication integrations
 */

import { supabase } from './supabase';
import { enterpriseManager, logAuditEvent } from './enterprise';

// Integration types
export const INTEGRATION_TYPES = {
  CRM: 'crm',
  FINANCIAL_DATA: 'financial_data',
  DOCUMENT_MANAGEMENT: 'document_management',
  COMMUNICATION: 'communication',
  EMAIL: 'email',
  CALENDAR: 'calendar'
};

// Integration providers
export const INTEGRATION_PROVIDERS = {
  // CRM Systems
  SALESFORCE: 'salesforce',
  HUBSPOT: 'hubspot',
  PIPEDRIVE: 'pipedrive',
  ZOHO_CRM: 'zoho_crm',
  
  // Financial Data
  BLOOMBERG: 'bloomberg',
  REUTERS: 'reuters',
  YAHOO_FINANCE: 'yahoo_finance',
  ALPHA_VANTAGE: 'alpha_vantage',
  
  // Document Management
  BOX: 'box',
  DROPBOX: 'dropbox',
  GOOGLE_DRIVE: 'google_drive',
  ONEDRIVE: 'onedrive',
  
  // Communication
  SLACK: 'slack',
  MICROSOFT_TEAMS: 'microsoft_teams',
  ZOOM: 'zoom',
  
  // Email
  OUTLOOK: 'outlook',
  GMAIL: 'gmail',
  
  // Calendar
  GOOGLE_CALENDAR: 'google_calendar',
  OUTLOOK_CALENDAR: 'outlook_calendar'
};

class IntegrationManager {
  constructor() {
    this.integrations = new Map();
    this.credentials = new Map();
  }

  // Initialize integrations
  async initialize() {
    try {
      await this.loadIntegrations();
      await this.loadCredentials();
    } catch (error) {
      console.error('Failed to initialize integrations:', error);
    }
  }

  // Load integrations from database
  async loadIntegrations() {
    try {
      const { data: integrations, error } = await supabase
        .from('integrations')
        .select('*')
        .eq('organization_id', enterpriseManager.getOrganization()?.id);

      if (error) throw error;

      integrations.forEach(integration => {
        this.integrations.set(integration.id, integration);
      });
    } catch (error) {
      console.error('Failed to load integrations:', error);
    }
  }

  // Load credentials from secure storage
  async loadCredentials() {
    try {
      const { data: credentials, error } = await supabase
        .from('integration_credentials')
        .select('*')
        .eq('organization_id', enterpriseManager.getOrganization()?.id);

      if (error) throw error;

      credentials.forEach(credential => {
        this.credentials.set(credential.integration_id, credential);
      });
    } catch (error) {
      console.error('Failed to load credentials:', error);
    }
  }

  // Create new integration
  async createIntegration(integrationData) {
    if (!enterpriseManager.hasPermission('manage_integrations')) {
      throw new Error('Insufficient permissions to manage integrations');
    }

    try {
      const { data: integration, error } = await supabase
        .from('integrations')
        .insert({
          name: integrationData.name,
          type: integrationData.type,
          provider: integrationData.provider,
          organization_id: enterpriseManager.getOrganization()?.id,
          config: integrationData.config || {},
          status: 'inactive'
        })
        .select()
        .single();

      if (error) throw error;

      this.integrations.set(integration.id, integration);

      // Log audit event
      await logAuditEvent({
        type: 'integration_created',
        data: { integrationId: integration.id, provider: integration.provider }
      });

      return integration;
    } catch (error) {
      console.error('Failed to create integration:', error);
      throw error;
    }
  }

  // Update integration
  async updateIntegration(integrationId, updates) {
    if (!enterpriseManager.hasPermission('manage_integrations')) {
      throw new Error('Insufficient permissions to manage integrations');
    }

    try {
      const { data: integration, error } = await supabase
        .from('integrations')
        .update(updates)
        .eq('id', integrationId)
        .select()
        .single();

      if (error) throw error;

      this.integrations.set(integration.id, integration);

      // Log audit event
      await logAuditEvent({
        type: 'integration_updated',
        data: { integrationId, updates }
      });

      return integration;
    } catch (error) {
      console.error('Failed to update integration:', error);
      throw error;
    }
  }

  // Delete integration
  async deleteIntegration(integrationId) {
    if (!enterpriseManager.hasPermission('manage_integrations')) {
      throw new Error('Insufficient permissions to manage integrations');
    }

    try {
      // Delete credentials first
      await supabase
        .from('integration_credentials')
        .delete()
        .eq('integration_id', integrationId);

      // Delete integration
      const { error } = await supabase
        .from('integrations')
        .delete()
        .eq('id', integrationId);

      if (error) throw error;

      this.integrations.delete(integrationId);
      this.credentials.delete(integrationId);

      // Log audit event
      await logAuditEvent({
        type: 'integration_deleted',
        data: { integrationId }
      });
    } catch (error) {
      console.error('Failed to delete integration:', error);
      throw error;
    }
  }

  // Store integration credentials
  async storeCredentials(integrationId, credentials) {
    if (!enterpriseManager.hasPermission('manage_integrations')) {
      throw new Error('Insufficient permissions to manage integrations');
    }

    try {
      const { data: credential, error } = await supabase
        .from('integration_credentials')
        .upsert({
          integration_id: integrationId,
          organization_id: enterpriseManager.getOrganization()?.id,
          credentials: credentials,
          encrypted: true
        })
        .select()
        .single();

      if (error) throw error;

      this.credentials.set(integrationId, credential);

      // Log audit event
      await logAuditEvent({
        type: 'credentials_stored',
        data: { integrationId }
      });

      return credential;
    } catch (error) {
      console.error('Failed to store credentials:', error);
      throw error;
    }
  }

  // Test integration connection
  async testConnection(integrationId) {
    try {
      const integration = this.integrations.get(integrationId);
      if (!integration) {
        throw new Error('Integration not found');
      }

      const credential = this.credentials.get(integrationId);
      if (!credential) {
        throw new Error('Credentials not found');
      }

      // Test connection based on provider
      const isConnected = await this.testProviderConnection(
        integration.provider,
        credential.credentials
      );

      // Update integration status
      await this.updateIntegration(integrationId, {
        status: isConnected ? 'active' : 'error',
        last_tested: new Date().toISOString()
      });

      return isConnected;
    } catch (error) {
      console.error('Failed to test connection:', error);
      throw error;
    }
  }

  // Test provider-specific connection
  async testProviderConnection(provider, credentials) {
    switch (provider) {
      case INTEGRATION_PROVIDERS.SALESFORCE:
        return await this.testSalesforceConnection(credentials);
      case INTEGRATION_PROVIDERS.HUBSPOT:
        return await this.testHubSpotConnection(credentials);
      case INTEGRATION_PROVIDERS.BLOOMBERG:
        return await this.testBloombergConnection(credentials);
      case INTEGRATION_PROVIDERS.BOX:
        return await this.testBoxConnection(credentials);
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  // Salesforce integration
  async testSalesforceConnection(credentials) {
    try {
      const response = await fetch(`${credentials.instanceUrl}/services/data/v58.0/sobjects/`, {
        headers: {
          'Authorization': `Bearer ${credentials.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Salesforce connection test failed:', error);
      return false;
    }
  }

  async syncSalesforceData(integrationId, dataType) {
    const integration = this.integrations.get(integrationId);
    const credential = this.credentials.get(integrationId);

    if (!integration || !credential) {
      throw new Error('Integration or credentials not found');
    }

    try {
      switch (dataType) {
        case 'contacts':
          return await this.syncSalesforceContacts(credential.credentials);
        case 'leads':
          return await this.syncSalesforceLeads(credential.credentials);
        case 'opportunities':
          return await this.syncSalesforceOpportunities(credential.credentials);
        default:
          throw new Error(`Unsupported data type: ${dataType}`);
      }
    } catch (error) {
      console.error('Salesforce sync failed:', error);
      throw error;
    }
  }

  async syncSalesforceContacts(credentials) {
    const response = await fetch(
      `${credentials.instanceUrl}/services/data/v58.0/query?q=SELECT+Id,FirstName,LastName,Email,Phone,Company+FROM+Contact`,
      {
        headers: {
          'Authorization': `Bearer ${credentials.accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch Salesforce contacts');
    }

    const data = await response.json();
    return data.records;
  }

  // HubSpot integration
  async testHubSpotConnection(credentials) {
    try {
      const response = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
        headers: {
          'Authorization': `Bearer ${credentials.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('HubSpot connection test failed:', error);
      return false;
    }
  }

  async syncHubSpotData(integrationId, dataType) {
    const integration = this.integrations.get(integrationId);
    const credential = this.credentials.get(integrationId);

    if (!integration || !credential) {
      throw new Error('Integration or credentials not found');
    }

    try {
      switch (dataType) {
        case 'contacts':
          return await this.syncHubSpotContacts(credential.credentials);
        case 'companies':
          return await this.syncHubSpotCompanies(credential.credentials);
        case 'deals':
          return await this.syncHubSpotDeals(credential.credentials);
        default:
          throw new Error(`Unsupported data type: ${dataType}`);
      }
    } catch (error) {
      console.error('HubSpot sync failed:', error);
      throw error;
    }
  }

  async syncHubSpotContacts(credentials) {
    const response = await fetch('https://api.hubapi.com/crm/v3/objects/contacts?limit=100', {
      headers: {
        'Authorization': `Bearer ${credentials.accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch HubSpot contacts');
    }

    const data = await response.json();
    return data.results;
  }

  // Bloomberg integration
  async testBloombergConnection(credentials) {
    try {
      // This would typically use Bloomberg API
      // For now, we'll simulate a connection test
      return true;
    } catch (error) {
      console.error('Bloomberg connection test failed:', error);
      return false;
    }
  }

  async getBloombergData(symbols, dataType) {
    try {
      // This would typically fetch data from Bloomberg API
      // For now, we'll return mock data
      const mockData = {
        quotes: symbols.map(symbol => ({
          symbol,
          price: Math.random() * 1000,
          change: (Math.random() - 0.5) * 10,
          volume: Math.floor(Math.random() * 1000000)
        })),
        timestamp: new Date().toISOString()
      };

      return mockData;
    } catch (error) {
      console.error('Bloomberg data fetch failed:', error);
      throw error;
    }
  }

  // Box integration
  async testBoxConnection(credentials) {
    try {
      const response = await fetch('https://api.box.com/2.0/users/me', {
        headers: {
          'Authorization': `Bearer ${credentials.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Box connection test failed:', error);
      return false;
    }
  }

  async uploadToBox(integrationId, file, folderId = '0') {
    const integration = this.integrations.get(integrationId);
    const credential = this.credentials.get(integrationId);

    if (!integration || !credential) {
      throw new Error('Integration or credentials not found');
    }

    try {
      // Create form data for file upload
      const formData = new FormData();
      formData.append('attributes', JSON.stringify({
        name: file.name,
        parent: { id: folderId }
      }));
      formData.append('file', file);

      const response = await fetch('https://upload.box.com/api/2.0/files/content', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${credential.credentials.accessToken}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to upload file to Box');
      }

      const data = await response.json();
      return data.entries[0];
    } catch (error) {
      console.error('Box upload failed:', error);
      throw error;
    }
  }

  // Slack integration
  async sendSlackMessage(integrationId, channel, message) {
    const integration = this.integrations.get(integrationId);
    const credential = this.credentials.get(integrationId);

    if (!integration || !credential) {
      throw new Error('Integration or credentials not found');
    }

    try {
      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${credential.credentials.botToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          channel,
          text: message
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send Slack message');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Slack message failed:', error);
      throw error;
    }
  }

  // Get all integrations
  getIntegrations() {
    return Array.from(this.integrations.values());
  }

  // Get integration by ID
  getIntegration(integrationId) {
    return this.integrations.get(integrationId);
  }

  // Get integrations by type
  getIntegrationsByType(type) {
    return Array.from(this.integrations.values()).filter(
      integration => integration.type === type
    );
  }

  // Get active integrations
  getActiveIntegrations() {
    return Array.from(this.integrations.values()).filter(
      integration => integration.status === 'active'
    );
  }

  // Check if integration is active
  isIntegrationActive(integrationId) {
    const integration = this.integrations.get(integrationId);
    return integration?.status === 'active';
  }

  // Get integration credentials
  getCredentials(integrationId) {
    return this.credentials.get(integrationId);
  }

  // Sync data from all active integrations
  async syncAllData() {
    const activeIntegrations = this.getActiveIntegrations();
    const syncResults = [];

    for (const integration of activeIntegrations) {
      try {
        const result = await this.syncIntegrationData(integration.id);
        syncResults.push({
          integrationId: integration.id,
          provider: integration.provider,
          success: true,
          data: result
        });
      } catch (error) {
        syncResults.push({
          integrationId: integration.id,
          provider: integration.provider,
          success: false,
          error: error.message
        });
      }
    }

    return syncResults;
  }

  // Sync data from specific integration
  async syncIntegrationData(integrationId) {
    const integration = this.integrations.get(integrationId);
    if (!integration) {
      throw new Error('Integration not found');
    }

    switch (integration.provider) {
      case INTEGRATION_PROVIDERS.SALESFORCE:
        return await this.syncSalesforceData(integrationId, 'contacts');
      case INTEGRATION_PROVIDERS.HUBSPOT:
        return await this.syncHubSpotData(integrationId, 'contacts');
      default:
        throw new Error(`Sync not implemented for provider: ${integration.provider}`);
    }
  }
}

// Create singleton instance
export const integrationManager = new IntegrationManager();

// Export utility functions
export const createIntegration = (data) => integrationManager.createIntegration(data);
export const updateIntegration = (id, updates) => integrationManager.updateIntegration(id, updates);
export const deleteIntegration = (id) => integrationManager.deleteIntegration(id);
export const testConnection = (id) => integrationManager.testConnection(id);
export const getIntegrations = () => integrationManager.getIntegrations();
export const getActiveIntegrations = () => integrationManager.getActiveIntegrations();
export const isIntegrationActive = (id) => integrationManager.isIntegrationActive(id);
export const syncAllData = () => integrationManager.syncAllData();
export const syncIntegrationData = (id) => integrationManager.syncIntegrationData(id);