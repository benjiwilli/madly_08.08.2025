/**
 * Subdomain Routing Configuration
 * Phase 7.1: Multi-tenant subdomain and custom domain setup
 */

// Environment configuration
export const ROUTING_CONFIG = {
  // Base domain for the application
  baseDomain: process.env.VITE_BASE_DOMAIN || 'cppdeallab.com',
  
  // Default subdomain prefix
  defaultSubdomain: process.env.VITE_DEFAULT_SUBDOMAIN || 'app',
  
  // Wildcard subdomain support
  wildcardSubdomains: true,
  
  // SSL certificate configuration
  ssl: {
    enabled: true,
    autoGenerate: true,
    provider: 'letsencrypt'
  },
  
  // Custom domain validation
  customDomains: {
    enabled: true,
    dnsVerification: true,
    sslRequired: true
  },
  
  // Reserved subdomains that cannot be used by tenants
  reservedSubdomains: [
    'www',
    'api',
    'admin',
    'app',
    'mail',
    'ftp',
    'cpanel',
    'webmail',
    'ns1',
    'ns2',
    'mx',
    'blog',
    'status',
    'support',
    'help',
    'docs',
    'dev',
    'test',
    'staging',
    'demo'
  ],
  
  // Redirect rules
  redirects: {
    // Redirect www to non-www
    wwwToNonWww: true,
    
    // Redirect HTTP to HTTPS
    httpToHttps: true,
    
    // Default tenant redirect
    defaultTenantRedirect: '/auth/select-tenant'
  }
};

// DNS record templates for custom domains
export const DNS_TEMPLATES = {
  // CNAME record for custom domains
  cname: {
    type: 'CNAME',
    name: '@',
    value: `custom.${ROUTING_CONFIG.baseDomain}`,
    ttl: 300
  },
  
  // A record for apex domains
  aRecord: {
    type: 'A',
    name: '@',
    value: process.env.VITE_SERVER_IP || '0.0.0.0',
    ttl: 300
  },
  
  // TXT record for domain verification
  verification: {
    type: 'TXT',
    name: '_cppdeallab-verification',
    value: '', // Generated dynamically
    ttl: 300
  }
};

// Subdomain validation rules
export const SUBDOMAIN_RULES = {
  // Minimum length
  minLength: 3,
  
  // Maximum length  
  maxLength: 20,
  
  // Allowed characters (alphanumeric and hyphens, no consecutive hyphens)
  pattern: /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/,
  
  // Cannot start or end with hyphen
  noLeadingTrailingHyphen: true,
  
  // Cannot contain consecutive hyphens
  noConsecutiveHyphens: true
};

// Custom domain validation rules
export const DOMAIN_RULES = {
  // Valid domain pattern
  pattern: /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/,
  
  // Maximum length
  maxLength: 253,
  
  // Blocked domains/TLDs
  blockedDomains: [
    'localhost',
    '127.0.0.1',
    '0.0.0.0'
  ],
  
  // Blocked TLDs
  blockedTlds: [
    'test',
    'invalid',
    'localhost'
  ]
};

// Route patterns for tenant resolution
export const ROUTE_PATTERNS = {
  // Subdomain pattern: {tenant}.cppdeallab.com
  subdomain: new RegExp(`^([a-z0-9-]+)\\.${ROUTING_CONFIG.baseDomain.replace('.', '\\.')}$`),
  
  // Custom domain pattern: any valid domain
  customDomain: /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/,
  
  // Default domain pattern
  defaultDomain: new RegExp(`^(?:www\\.)?${ROUTING_CONFIG.baseDomain.replace('.', '\\.')}$`)
};

// Error messages
export const ROUTING_ERRORS = {
  INVALID_SUBDOMAIN: 'Invalid subdomain format',
  RESERVED_SUBDOMAIN: 'This subdomain is reserved and cannot be used',
  SUBDOMAIN_TOO_SHORT: `Subdomain must be at least ${SUBDOMAIN_RULES.minLength} characters`,
  SUBDOMAIN_TOO_LONG: `Subdomain cannot exceed ${SUBDOMAIN_RULES.maxLength} characters`,
  INVALID_DOMAIN: 'Invalid domain format',
  DOMAIN_TOO_LONG: `Domain cannot exceed ${DOMAIN_RULES.maxLength} characters`,
  BLOCKED_DOMAIN: 'This domain is not allowed',
  TENANT_NOT_FOUND: 'Tenant not found for this domain',
  DNS_VERIFICATION_FAILED: 'DNS verification failed',
  SSL_SETUP_FAILED: 'SSL certificate setup failed'
};

// Utility functions
export const RoutingUtils = {
  /**
   * Extract subdomain from hostname
   */
  extractSubdomain(hostname) {
    const match = hostname.match(ROUTE_PATTERNS.subdomain);
    return match ? match[1] : null;
  },

  /**
   * Check if hostname is a custom domain
   */
  isCustomDomain(hostname) {
    return !hostname.endsWith(ROUTING_CONFIG.baseDomain);
  },

  /**
   * Check if hostname is the default domain
   */
  isDefaultDomain(hostname) {
    return ROUTE_PATTERNS.defaultDomain.test(hostname);
  },

  /**
   * Validate subdomain format
   */
  validateSubdomain(subdomain) {
    const errors = [];

    if (!subdomain) {
      errors.push('Subdomain is required');
      return { valid: false, errors };
    }

    if (subdomain.length < SUBDOMAIN_RULES.minLength) {
      errors.push(ROUTING_ERRORS.SUBDOMAIN_TOO_SHORT);
    }

    if (subdomain.length > SUBDOMAIN_RULES.maxLength) {
      errors.push(ROUTING_ERRORS.SUBDOMAIN_TOO_LONG);
    }

    if (!SUBDOMAIN_RULES.pattern.test(subdomain)) {
      errors.push(ROUTING_ERRORS.INVALID_SUBDOMAIN);
    }

    if (ROUTING_CONFIG.reservedSubdomains.includes(subdomain.toLowerCase())) {
      errors.push(ROUTING_ERRORS.RESERVED_SUBDOMAIN);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * Validate custom domain format
   */
  validateCustomDomain(domain) {
    const errors = [];

    if (!domain) {
      errors.push('Domain is required');
      return { valid: false, errors };
    }

    const normalizedDomain = domain.toLowerCase();

    if (normalizedDomain.length > DOMAIN_RULES.maxLength) {
      errors.push(ROUTING_ERRORS.DOMAIN_TOO_LONG);
    }

    if (!DOMAIN_RULES.pattern.test(normalizedDomain)) {
      errors.push(ROUTING_ERRORS.INVALID_DOMAIN);
    }

    if (DOMAIN_RULES.blockedDomains.includes(normalizedDomain)) {
      errors.push(ROUTING_ERRORS.BLOCKED_DOMAIN);
    }

    // Check for blocked TLDs
    const tld = normalizedDomain.split('.').pop();
    if (DOMAIN_RULES.blockedTlds.includes(tld)) {
      errors.push(ROUTING_ERRORS.BLOCKED_DOMAIN);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * Generate DNS verification token
   */
  generateVerificationToken() {
    return `cppdeallab-verify-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Build subdomain URL
   */
  buildSubdomainUrl(subdomain, path = '/') {
    const protocol = ROUTING_CONFIG.ssl.enabled ? 'https' : 'http';
    return `${protocol}://${subdomain}.${ROUTING_CONFIG.baseDomain}${path}`;
  },

  /**
   * Build custom domain URL
   */
  buildCustomDomainUrl(domain, path = '/') {
    const protocol = ROUTING_CONFIG.ssl.enabled ? 'https' : 'http';
    return `${protocol}://${domain}${path}`;
  },

  /**
   * Parse hostname to extract tenant info
   */
  parseHostname(hostname) {
    const normalizedHostname = hostname.toLowerCase();

    // Check if it's the default domain
    if (this.isDefaultDomain(normalizedHostname)) {
      return {
        type: 'default',
        tenantId: null,
        subdomain: null,
        customDomain: null
      };
    }

    // Check if it's a subdomain
    const subdomain = this.extractSubdomain(normalizedHostname);
    if (subdomain) {
      return {
        type: 'subdomain',
        tenantId: null, // To be resolved by tenant service
        subdomain,
        customDomain: null
      };
    }

    // Assume it's a custom domain
    if (this.isCustomDomain(normalizedHostname)) {
      return {
        type: 'custom',
        tenantId: null, // To be resolved by tenant service
        subdomain: null,
        customDomain: normalizedHostname
      };
    }

    return {
      type: 'unknown',
      tenantId: null,
      subdomain: null,
      customDomain: null
    };
  }
};

// Export all configurations
const tenantRoutingConfig = {
  ROUTING_CONFIG,
  DNS_TEMPLATES,
  SUBDOMAIN_RULES,
  DOMAIN_RULES,
  ROUTE_PATTERNS,
  ROUTING_ERRORS,
  RoutingUtils
};

export default tenantRoutingConfig;
