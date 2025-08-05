/**
 * Tenant Routing Service
 * Phase 7.1: Multi-tenant routing with subdomain and custom domain support
 * Handles tenant resolution, domain mapping, and routing logic
 */

import { multiTenantDB } from './multiTenantDatabase.js';
import { supabase } from '../utils/supabase.js';

class TenantRoutingService {
  constructor() {
    this.tenantCache = new Map();
    this.domainMappings = new Map();
    this.currentTenant = null;
  }

  /**
   * Initialize the routing service
   */
  async initialize() {
    await this.loadDomainMappings();
    await this.resolveTenantFromDomain();
  }

  /**
   * Load domain mappings from database
   */
  async loadDomainMappings() {
    try {
      // Get all organizations with domain mappings
      const { data: organizations, error } = await supabase
        .from('organizations')
        .select('id, subdomain, custom_domain, status')
        .eq('status', 'active');

      if (error) {
        console.error('Failed to load domain mappings:', error);
        return;
      }

      // Clear existing mappings
      this.domainMappings.clear();

      // Build domain mapping cache
      organizations.forEach(org => {
        // Add subdomain mapping
        if (org.subdomain) {
          const subdomainHost = `${org.subdomain}.${this.getBaseDomain()}`;
          this.domainMappings.set(subdomainHost, org.id);
        }

        // Add custom domain mapping
        if (org.custom_domain) {
          this.domainMappings.set(org.custom_domain, org.id);
        }
      });

      console.log(`Loaded ${this.domainMappings.size} domain mappings`);
    } catch (error) {
      console.error('Error loading domain mappings:', error);
    }
  }

  /**
   * Get the base domain for subdomain routing
   * @returns {string} Base domain
   */
  getBaseDomain() {
    // In production, this would be configurable
    const hostname = window.location.hostname;
    
    // Handle development environment
    if (hostname === 'localhost' || hostname.includes('127.0.0.1')) {
      return 'localhost:3000';
    }

    // Handle staging/production
    if (hostname.includes('deallab')) {
      return 'deallab.com';
    }

    return hostname;
  }

  /**
   * Resolve tenant from current domain
   * @returns {Promise<string|null>} Tenant ID
   */
  async resolveTenantFromDomain() {
    const hostname = window.location.hostname;
    
    // Check cache first
    if (this.tenantCache.has(hostname)) {
      const cached = this.tenantCache.get(hostname);
      if (Date.now() - cached.timestamp < 300000) { // 5 minutes cache
        this.currentTenant = cached.tenantId;
        return cached.tenantId;
      }
    }

    // Check domain mappings
    let tenantId = this.domainMappings.get(hostname);

    // If not found in cache, try subdomain parsing
    if (!tenantId) {
      tenantId = await this.resolveTenantFromSubdomain(hostname);
    }

    // Cache the result
    if (tenantId) {
      this.tenantCache.set(hostname, {
        tenantId,
        timestamp: Date.now()
      });
      this.currentTenant = tenantId;
      
      // Set tenant context in database service
      multiTenantDB.setTenantContext(tenantId);
    }

    return tenantId;
  }

  /**
   * Resolve tenant from subdomain
   * @param {string} hostname - Current hostname
   * @returns {Promise<string|null>} Tenant ID
   */
  async resolveTenantFromSubdomain(hostname) {
    const baseDomain = this.getBaseDomain();
    
    // Check if this is a subdomain
    if (hostname.endsWith(baseDomain) && hostname !== baseDomain) {
      const subdomain = hostname.replace(`.${baseDomain}`, '');
      
      // Query database for organization with this subdomain
      try {
        const { data: org, error } = await supabase
          .from('organizations')
          .select('id')
          .eq('subdomain', subdomain)
          .eq('status', 'active')
          .single();

        if (!error && org) {
          return org.id;
        }
      } catch (error) {
        console.error('Error resolving subdomain:', error);
      }
    }

    return null;
  }

  /**
   * Get current tenant information
   * @returns {Promise<Object|null>} Tenant information
   */
  async getCurrentTenant() {
    if (!this.currentTenant) {
      await this.resolveTenantFromDomain();
    }

    if (!this.currentTenant) {
      return null;
    }

    try {
      const { data: tenant, error } = await supabase
        .from('organizations')
        .select(`
          *,
          tenant_settings (*)
        `)
        .eq('id', this.currentTenant)
        .single();

      if (error) {
        console.error('Error fetching tenant:', error);
        return null;
      }

      return tenant;
    } catch (error) {
      console.error('Error getting current tenant:', error);
      return null;
    }
  }

  /**
   * Generate subdomain URL for tenant
   * @param {string} tenantId - Tenant ID
   * @param {string} path - Optional path
   * @returns {Promise<string>} Subdomain URL
   */
  async generateSubdomainUrl(tenantId, path = '') {
    try {
      const { data: org, error } = await supabase
        .from('organizations')
        .select('subdomain')
        .eq('id', tenantId)
        .single();

      if (error || !org?.subdomain) {
        throw new Error('Subdomain not found for tenant');
      }

      const protocol = window.location.protocol;
      const baseDomain = this.getBaseDomain();
      return `${protocol}//${org.subdomain}.${baseDomain}${path}`;
    } catch (error) {
      console.error('Error generating subdomain URL:', error);
      return null;
    }
  }

  /**
   * Setup custom domain for tenant
   * @param {string} tenantId - Tenant ID
   * @param {string} customDomain - Custom domain
   * @returns {Promise<Object>} Setup result
   */
  async setupCustomDomain(tenantId, customDomain) {
    try {
      // Validate domain format
      if (!this.isValidDomain(customDomain)) {
        throw new Error('Invalid domain format');
      }

      // Check if domain is already in use
      if (this.domainMappings.has(customDomain)) {
        throw new Error('Domain already in use');
      }

      // Update organization with custom domain
      const { error } = await supabase
        .from('organizations')
        .update({ custom_domain: customDomain })
        .eq('id', tenantId);

      if (error) {
        throw new Error(`Failed to set custom domain: ${error.message}`);
      }

      // Update domain mappings
      this.domainMappings.set(customDomain, tenantId);

      // Generate SSL certificate (placeholder)
      const sslResult = await this.generateSSLCertificate(customDomain);

      return {
        success: true,
        domain: customDomain,
        ssl: sslResult,
        instructions: this.generateDNSInstructions(customDomain)
      };
    } catch (error) {
      console.error('Error setting up custom domain:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Validate domain format
   * @param {string} domain - Domain to validate
   * @returns {boolean} Is valid
   */
  isValidDomain(domain) {
    const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return domainRegex.test(domain);
  }

  /**
   * Generate SSL certificate for custom domain
   * @param {string} domain - Domain for SSL
   * @returns {Promise<Object>} SSL certificate info
   */
  async generateSSLCertificate(domain) {
    // Placeholder for Let's Encrypt integration
    return {
      status: 'pending',
      domain,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
    };
  }

  /**
   * Generate DNS setup instructions
   * @param {string} domain - Custom domain
   * @returns {Object} DNS instructions
   */
  generateDNSInstructions(domain) {
    const baseDomain = this.getBaseDomain();
    
    return {
      records: [
        {
          type: 'CNAME',
          name: domain,
          value: baseDomain,
          ttl: 300
        },
        {
          type: 'TXT',
          name: `_deallab-verification.${domain}`,
          value: `deallab-verification=${this.generateVerificationToken()}`,
          ttl: 300
        }
      ],
      instructions: [
        `Add a CNAME record pointing ${domain} to ${baseDomain}`,
        'Add the TXT record for domain verification',
        'DNS changes may take up to 24 hours to propagate',
        'SSL certificate will be automatically generated once DNS is configured'
      ]
    };
  }

  /**
   * Generate domain verification token
   * @returns {string} Verification token
   */
  generateVerificationToken() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  /**
   * Verify custom domain setup
   * @param {string} domain - Domain to verify
   * @returns {Promise<Object>} Verification result
   */
  async verifyCustomDomain(domain) {
    try {
      // Check DNS resolution (placeholder)
      const dnsResult = await this.checkDNSResolution(domain);
      
      // Check SSL certificate (placeholder)
      const sslResult = await this.checkSSLCertificate(domain);

      return {
        dns: dnsResult,
        ssl: sslResult,
        verified: dnsResult.success && sslResult.success
      };
    } catch (error) {
      return {
        verified: false,
        error: error.message
      };
    }
  }

  /**
   * Check DNS resolution
   * @param {string} domain - Domain to check
   * @returns {Promise<Object>} DNS check result
   */
  async checkDNSResolution(domain) {
    // Placeholder for actual DNS checking
    return {
      success: true,
      resolvedTo: this.getBaseDomain(),
      checkedAt: new Date().toISOString()
    };
  }

  /**
   * Check SSL certificate
   * @param {string} domain - Domain to check
   * @returns {Promise<Object>} SSL check result
   */
  async checkSSLCertificate(domain) {
    // Placeholder for actual SSL checking
    return {
      success: true,
      issuer: 'Let\'s Encrypt',
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      checkedAt: new Date().toISOString()
    };
  }

  /**
   * Remove custom domain
   * @param {string} tenantId - Tenant ID
   * @returns {Promise<Object>} Removal result
   */
  async removeCustomDomain(tenantId) {
    try {
      const { data: org, error } = await supabase
        .from('organizations')
        .update({ custom_domain: null })
        .eq('id', tenantId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to remove custom domain: ${error.message}`);
      }

      // Remove from domain mappings
      for (const [domain, id] of this.domainMappings.entries()) {
        if (id === tenantId && domain !== `${org.subdomain}.${this.getBaseDomain()}`) {
          this.domainMappings.delete(domain);
          break;
        }
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get tenant routing information
   * @returns {Object} Routing info
   */
  getTenantRoutingInfo() {
    return {
      currentTenant: this.currentTenant,
      hostname: window.location.hostname,
      baseDomain: this.getBaseDomain(),
      mappings: Array.from(this.domainMappings.entries()),
      cache: Array.from(this.tenantCache.entries())
    };
  }

  /**
   * Clear tenant cache
   */
  clearCache() {
    this.tenantCache.clear();
    this.currentTenant = null;
  }

  /**
   * Refresh domain mappings
   */
  async refresh() {
    this.clearCache();
    await this.loadDomainMappings();
    await this.resolveTenantFromDomain();
  }
}

// Create singleton instance
export const tenantRouter = new TenantRoutingService();
export default TenantRoutingService;
