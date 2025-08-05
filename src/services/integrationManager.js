/**
 * Integration Connectors
 * Phase 7.2: External system integration for workflow automation
 * Provides standardized connectors for popular business tools
 */

// Base integration connector class
class BaseConnector {
  constructor(config) {
    this.config = config;
    this.type = config.type;
    this.enabled = config.enabled || false;
    this.organizationId = config.organizationId;
  }

  async authenticate() {
    throw new Error('authenticate() must be implemented by connector');
  }

  async validateConnection() {
    throw new Error('validateConnection() must be implemented by connector');
  }

  async execute(action, params) {
    throw new Error('execute() must be implemented by connector');
  }

  async disconnect() {
    // Override if needed
    return true;
  }
}

// Slack Integration Connector
class SlackConnector extends BaseConnector {
  constructor(config) {
    super({ ...config, type: 'slack' });
    this.baseUrl = 'https://slack.com/api';
    this.token = config.token;
  }

  async authenticate() {
    try {
      const response = await fetch(`${this.baseUrl}/auth.test`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (!data.ok) {
        throw new Error(data.error || 'Slack authentication failed');
      }

      this.teamInfo = data;
      return { success: true, team: data.team, user: data.user };
    } catch (error) {
      throw new Error(`Slack authentication failed: ${error.message}`);
    }
  }

  async validateConnection() {
    try {
      await this.authenticate();
      return { valid: true, message: 'Slack connection validated successfully' };
    } catch (error) {
      return { valid: false, message: error.message };
    }
  }

  async execute(action, params) {
    switch (action) {
      case 'send_message':
        return this.sendMessage(params);
      case 'create_channel':
        return this.createChannel(params);
      case 'invite_to_channel':
        return this.inviteToChannel(params);
      default:
        throw new Error(`Unsupported Slack action: ${action}`);
    }
  }

  async sendMessage({ channel, text, attachments, blocks }) {
    try {
      const payload = {
        channel,
        text,
        ...(attachments && { attachments }),
        ...(blocks && { blocks })
      };

      const response = await fetch(`${this.baseUrl}/chat.postMessage`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      
      if (!data.ok) {
        throw new Error(data.error || 'Failed to send Slack message');
      }

      return { success: true, messageId: data.ts, channel: data.channel };
    } catch (error) {
      throw new Error(`Failed to send Slack message: ${error.message}`);
    }
  }

  async createChannel({ name, isPrivate = false, purpose }) {
    try {
      const endpoint = isPrivate ? 'groups.create' : 'channels.create';
      const payload = { name, ...(purpose && { purpose }) };

      const response = await fetch(`${this.baseUrl}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      
      if (!data.ok) {
        throw new Error(data.error || 'Failed to create Slack channel');
      }

      return { success: true, channel: data.channel || data.group };
    } catch (error) {
      throw new Error(`Failed to create Slack channel: ${error.message}`);
    }
  }

  async inviteToChannel({ channel, users }) {
    try {
      const response = await fetch(`${this.baseUrl}/conversations.invite`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ channel, users: users.join(',') })
      });

      const data = await response.json();
      
      if (!data.ok) {
        throw new Error(data.error || 'Failed to invite users to Slack channel');
      }

      return { success: true, channel: data.channel };
    } catch (error) {
      throw new Error(`Failed to invite users to Slack channel: ${error.message}`);
    }
  }
}

// Microsoft Teams Integration Connector
class TeamsConnector extends BaseConnector {
  constructor(config) {
    super({ ...config, type: 'teams' });
    this.baseUrl = 'https://graph.microsoft.com/v1.0';
    this.token = config.token;
  }

  async authenticate() {
    try {
      const response = await fetch(`${this.baseUrl}/me`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Microsoft Teams authentication failed');
      }

      const user = await response.json();
      this.userInfo = user;
      return { success: true, user };
    } catch (error) {
      throw new Error(`Teams authentication failed: ${error.message}`);
    }
  }

  async validateConnection() {
    try {
      await this.authenticate();
      return { valid: true, message: 'Teams connection validated successfully' };
    } catch (error) {
      return { valid: false, message: error.message };
    }
  }

  async execute(action, params) {
    switch (action) {
      case 'send_message':
        return this.sendMessage(params);
      case 'create_team':
        return this.createTeam(params);
      case 'add_member':
        return this.addMember(params);
      default:
        throw new Error(`Unsupported Teams action: ${action}`);
    }
  }

  async sendMessage({ chatId, teamId, channelId, message }) {
    try {
      let endpoint;
      if (chatId) {
        endpoint = `/chats/${chatId}/messages`;
      } else if (teamId && channelId) {
        endpoint = `/teams/${teamId}/channels/${channelId}/messages`;
      } else {
        throw new Error('Either chatId or teamId/channelId must be provided');
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          body: {
            content: message,
            contentType: 'text'
          }
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send Teams message');
      }

      const data = await response.json();
      return { success: true, messageId: data.id };
    } catch (error) {
      throw new Error(`Failed to send Teams message: ${error.message}`);
    }
  }

  async createTeam({ displayName, description, visibility = 'private' }) {
    try {
      const response = await fetch(`${this.baseUrl}/teams`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          'template@odata.bind': "https://graph.microsoft.com/v1.0/teamsTemplates('standard')",
          displayName,
          description,
          visibility
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create Teams team');
      }

      const team = await response.json();
      return { success: true, team };
    } catch (error) {
      throw new Error(`Failed to create Teams team: ${error.message}`);
    }
  }
}

// Email Integration Connector (Generic SMTP/SendGrid)
class EmailConnector extends BaseConnector {
  constructor(config) {
    super({ ...config, type: 'email' });
    this.provider = config.provider || 'sendgrid'; // sendgrid, smtp, ses
    this.apiKey = config.apiKey;
    this.baseUrl = this.getProviderUrl();
  }

  getProviderUrl() {
    switch (this.provider) {
      case 'sendgrid':
        return 'https://api.sendgrid.com/v3';
      case 'ses':
        return 'https://email.us-east-1.amazonaws.com';
      default:
        return null;
    }
  }

  async authenticate() {
    if (this.provider === 'sendgrid') {
      try {
        const response = await fetch(`${this.baseUrl}/user/profile`, {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('SendGrid authentication failed');
        }

        const profile = await response.json();
        return { success: true, profile };
      } catch (error) {
        throw new Error(`Email authentication failed: ${error.message}`);
      }
    }
    
    return { success: true }; // For SMTP, validation happens on send
  }

  async validateConnection() {
    try {
      await this.authenticate();
      return { valid: true, message: 'Email connection validated successfully' };
    } catch (error) {
      return { valid: false, message: error.message };
    }
  }

  async execute(action, params) {
    switch (action) {
      case 'send_email':
        return this.sendEmail(params);
      case 'send_template_email':
        return this.sendTemplateEmail(params);
      default:
        throw new Error(`Unsupported email action: ${action}`);
    }
  }

  async sendEmail({ to, from, subject, html, text, attachments }) {
    if (this.provider === 'sendgrid') {
      return this.sendSendGridEmail({ to, from, subject, html, text, attachments });
    } else {
      throw new Error(`Provider ${this.provider} not implemented`);
    }
  }

  async sendSendGridEmail({ to, from, subject, html, text, attachments }) {
    try {
      const payload = {
        personalizations: [{
          to: Array.isArray(to) ? to.map(email => ({ email })) : [{ email: to }]
        }],
        from: { email: from },
        subject,
        content: [
          ...(text ? [{ type: 'text/plain', value: text }] : []),
          ...(html ? [{ type: 'text/html', value: html }] : [])
        ],
        ...(attachments && { attachments })
      };

      const response = await fetch(`${this.baseUrl}/mail/send`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`SendGrid API error: ${error}`);
      }

      return { success: true, messageId: response.headers.get('x-message-id') };
    } catch (error) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
}

// Zapier Webhook Connector
class ZapierConnector extends BaseConnector {
  constructor(config) {
    super({ ...config, type: 'zapier' });
    this.webhookUrl = config.webhookUrl;
  }

  async authenticate() {
    // Zapier webhooks don't require authentication
    return { success: true };
  }

  async validateConnection() {
    try {
      // Test the webhook with a validation payload
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          test: true,
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error('Zapier webhook validation failed');
      }

      return { valid: true, message: 'Zapier webhook validated successfully' };
    } catch (error) {
      return { valid: false, message: error.message };
    }
  }

  async execute(action, params) {
    switch (action) {
      case 'trigger_zap':
        return this.triggerZap(params);
      default:
        throw new Error(`Unsupported Zapier action: ${action}`);
    }
  }

  async triggerZap(data) {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data,
          timestamp: new Date().toISOString(),
          source: 'CPP DealLab Workflow'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to trigger Zapier webhook');
      }

      return { success: true, response: await response.text() };
    } catch (error) {
      throw new Error(`Failed to trigger Zapier webhook: ${error.message}`);
    }
  }
}

// Integration Manager
class IntegrationManager {
  constructor() {
    this.connectors = new Map();
    this.availableConnectors = {
      slack: SlackConnector,
      teams: TeamsConnector,
      email: EmailConnector,
      zapier: ZapierConnector
    };
  }

  async registerConnector(organizationId, type, config) {
    try {
      const ConnectorClass = this.availableConnectors[type];
      if (!ConnectorClass) {
        throw new Error(`Unsupported connector type: ${type}`);
      }

      const connector = new ConnectorClass({
        ...config,
        type,
        organizationId
      });

      // Validate the connection
      const validation = await connector.validateConnection();
      if (!validation.valid) {
        throw new Error(validation.message);
      }

      // Store connector configuration in database
      await this.saveConnectorConfig(organizationId, type, {
        ...config,
        status: 'active',
        lastValidated: new Date().toISOString()
      });

      // Cache the connector
      const connectorKey = `${organizationId}:${type}`;
      this.connectors.set(connectorKey, connector);

      return { success: true, connector };
    } catch (error) {
      throw new Error(`Failed to register connector: ${error.message}`);
    }
  }

  async getConnector(organizationId, type) {
    const connectorKey = `${organizationId}:${type}`;
    
    if (this.connectors.has(connectorKey)) {
      return this.connectors.get(connectorKey);
    }

    // Load from database and create connector
    const config = await this.loadConnectorConfig(organizationId, type);
    if (!config || config.status !== 'active') {
      throw new Error(`Connector ${type} not found or inactive for organization ${organizationId}`);
    }

    const ConnectorClass = this.availableConnectors[type];
    const connector = new ConnectorClass(config);
    
    this.connectors.set(connectorKey, connector);
    return connector;
  }

  async executeIntegration(organizationId, type, action, params) {
    try {
      const connector = await this.getConnector(organizationId, type);
      const result = await connector.execute(action, params);
      
      // Log the integration execution
      await this.logIntegrationExecution(organizationId, type, action, {
        success: true,
        result,
        timestamp: new Date().toISOString()
      });

      return result;
    } catch (error) {
      // Log the error
      await this.logIntegrationExecution(organizationId, type, action, {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      });

      throw error;
    }
  }

  async listConnectors(organizationId) {
    try {
      // This would query the database for all connectors for the organization
      const configs = await this.loadAllConnectorConfigs(organizationId);
      
      return configs.map(config => ({
        type: config.type,
        status: config.status,
        lastValidated: config.lastValidated,
        enabled: config.enabled
      }));
    } catch (error) {
      throw new Error(`Failed to list connectors: ${error.message}`);
    }
  }

  async removeConnector(organizationId, type) {
    try {
      const connectorKey = `${organizationId}:${type}`;
      
      // Remove from cache
      if (this.connectors.has(connectorKey)) {
        const connector = this.connectors.get(connectorKey);
        await connector.disconnect();
        this.connectors.delete(connectorKey);
      }

      // Remove from database
      await this.deleteConnectorConfig(organizationId, type);

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to remove connector: ${error.message}`);
    }
  }

  // Database operations (would use Supabase in real implementation)
  async saveConnectorConfig(organizationId, type, config) {
    // Implementation would save to Supabase integration_configs table
    console.log('Saving connector config:', { organizationId, type, config });
  }

  async loadConnectorConfig(organizationId, type) {
    // Implementation would load from Supabase integration_configs table
    console.log('Loading connector config:', { organizationId, type });
    return null; // Placeholder
  }

  async loadAllConnectorConfigs(organizationId) {
    // Implementation would load all configs from Supabase
    console.log('Loading all connector configs for:', organizationId);
    return []; // Placeholder
  }

  async deleteConnectorConfig(organizationId, type) {
    // Implementation would delete from Supabase
    console.log('Deleting connector config:', { organizationId, type });
  }

  async logIntegrationExecution(organizationId, type, action, result) {
    // Implementation would log to Supabase integration_logs table
    console.log('Logging integration execution:', { organizationId, type, action, result });
  }
}

// Create singleton instance
export const integrationManager = new IntegrationManager();

// Export connector types
export const CONNECTOR_TYPES = {
  SLACK: 'slack',
  TEAMS: 'teams',
  EMAIL: 'email',
  ZAPIER: 'zapier'
};

// Export integration actions
export const INTEGRATION_ACTIONS = {
  SLACK: {
    SEND_MESSAGE: 'send_message',
    CREATE_CHANNEL: 'create_channel',
    INVITE_TO_CHANNEL: 'invite_to_channel'
  },
  TEAMS: {
    SEND_MESSAGE: 'send_message',
    CREATE_TEAM: 'create_team',
    ADD_MEMBER: 'add_member'
  },
  EMAIL: {
    SEND_EMAIL: 'send_email',
    SEND_TEMPLATE_EMAIL: 'send_template_email'
  },
  ZAPIER: {
    TRIGGER_ZAP: 'trigger_zap'
  }
};

export default integrationManager;
