/**
 * Enterprise Multi-Tenant Management System
 * Advanced user management, role-based access control, and enterprise security
 * Phase 7.1: Multi-tenant architecture with white-label capabilities
 */

import { supabase } from './supabase';

// Role definitions
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  PARTNER: 'partner',
  MANAGER: 'manager',
  ANALYST: 'analyst',
  VIEWER: 'viewer',
  GUEST: 'guest'
};

// Subscription plan definitions
export const SUBSCRIPTION_PLANS = {
  BASIC: 'basic',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
  CUSTOM: 'custom'
};

// Organization status definitions
export const ORG_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  TRIAL: 'trial',
  INACTIVE: 'inactive'
};

// Permission definitions
export const PERMISSIONS = {
  // User management
  MANAGE_USERS: 'manage_users',
  VIEW_USERS: 'view_users',
  CREATE_USERS: 'create_users',
  DELETE_USERS: 'delete_users',
  
  // Deal management
  MANAGE_DEALS: 'manage_deals',
  VIEW_DEALS: 'view_deals',
  CREATE_DEALS: 'create_deals',
  EDIT_DEALS: 'edit_deals',
  DELETE_DEALS: 'delete_deals',
  APPROVE_DEALS: 'approve_deals',
  
  // Financial modeling
  MANAGE_MODELS: 'manage_models',
  VIEW_MODELS: 'view_models',
  CREATE_MODELS: 'create_models',
  EDIT_MODELS: 'edit_models',
  DELETE_MODELS: 'delete_models',
  
  // Analytics and reporting
  VIEW_ANALYTICS: 'view_analytics',
  EXPORT_DATA: 'export_data',
  GENERATE_REPORTS: 'generate_reports',
  
  // System administration
  MANAGE_SYSTEM: 'manage_system',
  VIEW_LOGS: 'view_logs',
  MANAGE_SETTINGS: 'manage_settings',
  
  // Integration management
  MANAGE_INTEGRATIONS: 'manage_integrations',
  VIEW_INTEGRATIONS: 'view_integrations',
  
  // Workflow management
  MANAGE_WORKFLOWS: 'manage_workflows',
  EXECUTE_WORKFLOWS: 'execute_workflows',
  VIEW_WORKFLOWS: 'view_workflows',
  
  // Organization management
  MANAGE_ORGANIZATION: 'manage_organization',
  VIEW_ORGANIZATION: 'view_organization',
  MANAGE_BILLING: 'manage_billing',
  
  // White-label features
  MANAGE_BRANDING: 'manage_branding',
  CUSTOM_DOMAINS: 'custom_domains'
};

// Role-permission mapping
export const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: [
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USERS,
    PERMISSIONS.MANAGE_DEALS,
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.CREATE_DEALS,
    PERMISSIONS.EDIT_DEALS,
    PERMISSIONS.DELETE_DEALS,
    PERMISSIONS.APPROVE_DEALS,
    PERMISSIONS.MANAGE_MODELS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.CREATE_MODELS,
    PERMISSIONS.EDIT_MODELS,
    PERMISSIONS.DELETE_MODELS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_DATA,
    PERMISSIONS.GENERATE_REPORTS,
    PERMISSIONS.MANAGE_SYSTEM,
    PERMISSIONS.VIEW_LOGS,
    PERMISSIONS.MANAGE_SETTINGS,
    PERMISSIONS.MANAGE_INTEGRATIONS,
    PERMISSIONS.VIEW_INTEGRATIONS,
    PERMISSIONS.MANAGE_WORKFLOWS,
    PERMISSIONS.EXECUTE_WORKFLOWS,
    PERMISSIONS.VIEW_WORKFLOWS,
    PERMISSIONS.MANAGE_ORGANIZATION,
    PERMISSIONS.VIEW_ORGANIZATION,
    PERMISSIONS.MANAGE_BRANDING
  ],
  [ROLES.PARTNER]: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.MANAGE_DEALS,
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.CREATE_DEALS,
    PERMISSIONS.EDIT_DEALS,
    PERMISSIONS.APPROVE_DEALS,
    PERMISSIONS.MANAGE_MODELS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.CREATE_MODELS,
    PERMISSIONS.EDIT_MODELS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_DATA,
    PERMISSIONS.GENERATE_REPORTS,
    PERMISSIONS.VIEW_INTEGRATIONS,
    PERMISSIONS.EXECUTE_WORKFLOWS,
    PERMISSIONS.VIEW_WORKFLOWS,
    PERMISSIONS.VIEW_ORGANIZATION
  ],
  [ROLES.MANAGER]: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.MANAGE_DEALS,
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.CREATE_DEALS,
    PERMISSIONS.EDIT_DEALS,
    PERMISSIONS.APPROVE_DEALS,
    PERMISSIONS.MANAGE_MODELS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.CREATE_MODELS,
    PERMISSIONS.EDIT_MODELS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_DATA,
    PERMISSIONS.GENERATE_REPORTS,
    PERMISSIONS.VIEW_INTEGRATIONS,
    PERMISSIONS.EXECUTE_WORKFLOWS,
    PERMISSIONS.VIEW_WORKFLOWS
  ],
  [ROLES.ANALYST]: [
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.CREATE_DEALS,
    PERMISSIONS.EDIT_DEALS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.CREATE_MODELS,
    PERMISSIONS.EDIT_MODELS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_DATA,
    PERMISSIONS.GENERATE_REPORTS,
    PERMISSIONS.EXECUTE_WORKFLOWS,
    PERMISSIONS.VIEW_WORKFLOWS
  ],
  [ROLES.VIEWER]: [
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.VIEW_WORKFLOWS
  ],
  [ROLES.GUEST]: []
};

class EnterpriseManager {
  constructor() {
    this.currentUser = null;
    this.userPermissions = new Set();
    this.organization = null;
    this.tenantConfig = null;
  }

  // Enhanced initialization for multi-tenant support
  async initialize() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await this.loadUserPermissions(user.id);
        await this.loadOrganization(user.id);
        await this.loadTenantConfig();
      }
    } catch (error) {
      console.error('Failed to initialize enterprise features:', error);
    }
  }

  // Load user permissions
  async loadUserPermissions(userId) {
    try {
      const { data: userProfile, error } = await supabase
        .from('user_profiles')
        .select('role, custom_permissions')
        .eq('user_id', userId)
        .single();

      if (error) throw error;

      this.currentUser = { id: userId, ...userProfile };
      this.userPermissions = new Set();

      // Add role-based permissions
      if (userProfile.role && ROLE_PERMISSIONS[userProfile.role]) {
        ROLE_PERMISSIONS[userProfile.role].forEach(permission => {
          this.userPermissions.add(permission);
        });
      }

      // Add custom permissions
      if (userProfile.custom_permissions) {
        userProfile.custom_permissions.forEach(permission => {
          this.userPermissions.add(permission);
        });
      }
    } catch (error) {
      console.error('Failed to load user permissions:', error);
    }
  }

  // Load organization information
  async loadOrganization(userId, organizationId = null) {
    try {
      let targetOrgId = organizationId;
      
      if (!targetOrgId) {
        const { data: userProfile, error } = await supabase
          .from('user_profiles')
          .select('organization_id')
          .eq('user_id', userId)
          .single();

        if (error) throw error;
        targetOrgId = userProfile.organization_id;
      }

      if (targetOrgId) {
        const { data: organization, error: orgError } = await supabase
          .from('organizations')
          .select('*')
          .eq('id', targetOrgId)
          .single();

        if (orgError) throw orgError;
        this.organization = organization;
      }
    } catch (error) {
      console.error('Failed to load organization:', error);
    }
  }

  // Check if user has permission
  hasPermission(permission) {
    return this.userPermissions.has(permission);
  }

  // Check if user has any of the specified permissions
  hasAnyPermission(permissions) {
    return permissions.some(permission => this.userPermissions.has(permission));
  }

  // Check if user has all of the specified permissions
  hasAllPermissions(permissions) {
    return permissions.every(permission => this.userPermissions.has(permission));
  }

  // Get user role
  getUserRole() {
    return this.currentUser?.role || ROLES.GUEST;
  }

  // Get user permissions
  getUserPermissions() {
    return Array.from(this.userPermissions);
  }

  // Get organization
  getOrganization() {
    return this.organization;
  }

  // User management functions
  async createUser(userData) {
    if (!this.hasPermission(PERMISSIONS.CREATE_USERS)) {
      throw new Error('Insufficient permissions to create users');
    }

    try {
      const { data: user, error } = await supabase.auth.admin.createUser({
        email: userData.email,
        password: userData.password,
        email_confirm: true
      });

      if (error) throw error;

      // Create user profile
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          user_id: user.user.id,
          first_name: userData.firstName,
          last_name: userData.lastName,
          role: userData.role || ROLES.VIEWER,
          organization_id: this.organization?.id,
          custom_permissions: userData.customPermissions || []
        });

      if (profileError) throw profileError;

      return user.user;
    } catch (error) {
      console.error('Failed to create user:', error);
      throw error;
    }
  }

  async updateUser(userId, updates) {
    if (!this.hasPermission(PERMISSIONS.MANAGE_USERS)) {
      throw new Error('Insufficient permissions to update users');
    }

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('user_id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to update user:', error);
      throw error;
    }
  }

  async deleteUser(userId) {
    if (!this.hasPermission(PERMISSIONS.DELETE_USERS)) {
      throw new Error('Insufficient permissions to delete users');
    }

    try {
      // Delete user profile first
      const { error: profileError } = await supabase
        .from('user_profiles')
        .delete()
        .eq('user_id', userId);

      if (profileError) throw profileError;

      // Delete user account
      const { error } = await supabase.auth.admin.deleteUser(userId);
      if (error) throw error;
    } catch (error) {
      console.error('Failed to delete user:', error);
      throw error;
    }
  }

  async getUsers(filters = {}) {
    if (!this.hasPermission(PERMISSIONS.VIEW_USERS)) {
      throw new Error('Insufficient permissions to view users');
    }

    try {
      let query = supabase
        .from('user_profiles')
        .select(`
          *,
          organizations(name, domain)
        `);

      // Apply organization filter if user is not super admin
      if (this.getUserRole() !== ROLES.SUPER_ADMIN && this.organization) {
        query = query.eq('organization_id', this.organization.id);
      }

      // Apply additional filters
      if (filters.role) {
        query = query.eq('role', filters.role);
      }

      if (filters.status) {
        query = query.eq('status', filters.status);
      }

      const { data: users, error } = await query;
      if (error) throw error;

      return users;
    } catch (error) {
      console.error('Failed to get users:', error);
      throw error;
    }
  }

  // Enhanced Organization management for multi-tenancy
  async createOrganization(orgData) {
    if (!this.hasPermission(PERMISSIONS.MANAGE_SYSTEM)) {
      throw new Error('Insufficient permissions to create organizations');
    }

    try {
      const { data: organization, error } = await supabase
        .from('organizations')
        .insert({
          name: orgData.name,
          slug: orgData.slug || orgData.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          domain: orgData.domain,
          status: orgData.status || ORG_STATUS.TRIAL,
          subscription_plan: orgData.subscriptionPlan || SUBSCRIPTION_PLANS.BASIC,
          billing_email: orgData.billingEmail,
          max_users: orgData.maxUsers || 10,
          max_deals: orgData.maxDeals || 100,
          feature_flags: orgData.featureFlags || {},
          branding_config: orgData.brandingConfig || {},
          settings: orgData.settings || {}
        })
        .select()
        .single();

      if (error) throw error;

      // Create default roles for the organization
      await this.createDefaultRoles(organization.id);

      // Log organization creation
      await this.logAuditEvent({
        type: 'organization_created',
        data: { organizationId: organization.id, name: organization.name },
        ipAddress: 'client-ip',
        userAgent: navigator.userAgent
      });

      return organization;
    } catch (error) {
      console.error('Failed to create organization:', error);
      throw error;
    }
  }

  async updateOrganization(orgId, updates) {
    if (!this.hasPermission(PERMISSIONS.MANAGE_ORGANIZATION)) {
      throw new Error('Insufficient permissions to update organization');
    }

    try {
      const { data: organization, error } = await supabase
        .from('organizations')
        .update(updates)
        .eq('id', orgId)
        .select()
        .single();

      if (error) throw error;

      // Log organization update
      await this.logAuditEvent({
        type: 'organization_updated',
        data: { organizationId: orgId, updates },
        ipAddress: 'client-ip',
        userAgent: navigator.userAgent
      });

      return organization;
    } catch (error) {
      console.error('Failed to update organization:', error);
      throw error;
    }
  }

  // Audit logging
  async logAuditEvent(event) {
    try {
      const { error } = await supabase
        .from('audit_logs')
        .insert({
          user_id: this.currentUser?.id,
          organization_id: this.organization?.id,
          event_type: event.type,
          event_data: event.data,
          ip_address: event.ipAddress,
          user_agent: event.userAgent,
          timestamp: new Date().toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Failed to log audit event:', error);
    }
  }

  // Get audit logs
  async getAuditLogs(filters = {}) {
    if (!this.hasPermission(PERMISSIONS.VIEW_LOGS)) {
      throw new Error('Insufficient permissions to view audit logs');
    }

    try {
      let query = supabase
        .from('audit_logs')
        .select(`
          *,
          user_profiles(first_name, last_name, email)
        `)
        .order('timestamp', { ascending: false });

      // Apply organization filter if user is not super admin
      if (this.getUserRole() !== ROLES.SUPER_ADMIN && this.organization) {
        query = query.eq('organization_id', this.organization.id);
      }

      // Apply additional filters
      if (filters.eventType) {
        query = query.eq('event_type', filters.eventType);
      }

      if (filters.userId) {
        query = query.eq('user_id', filters.userId);
      }

      if (filters.dateFrom) {
        query = query.gte('timestamp', filters.dateFrom);
      }

      if (filters.dateTo) {
        query = query.lte('timestamp', filters.dateTo);
      }

      const { data: logs, error } = await query;
      if (error) throw error;

      return logs;
    } catch (error) {
      console.error('Failed to get audit logs:', error);
      throw error;
    }
  }

  // Security functions
  async validateSession() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;

      if (!session) {
        return false;
      }

      // Check if session is still valid
      const now = Math.floor(Date.now() / 1000);
      if (session.expires_at < now) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Session validation failed:', error);
      return false;
    }
  }

  async refreshSession() {
    try {
      const { data: { session }, error } = await supabase.auth.refreshSession();
      if (error) throw error;
      return session;
    } catch (error) {
      console.error('Session refresh failed:', error);
      throw error;
    }
  }

  // Data export with permissions
  async exportData(dataType, filters = {}) {
    if (!this.hasPermission(PERMISSIONS.EXPORT_DATA)) {
      throw new Error('Insufficient permissions to export data');
    }

    try {
      // Log export event
      await this.logAuditEvent({
        type: 'data_export',
        data: { dataType, filters },
        ipAddress: 'client-ip',
        userAgent: navigator.userAgent
      });

      // Implement data export logic based on type
      switch (dataType) {
        case 'deals':
          return await this.exportDeals(filters);
        case 'users':
          return await this.exportUsers(filters);
        case 'audit_logs':
          return await this.exportAuditLogs(filters);
        default:
          throw new Error(`Unsupported data type: ${dataType}`);
      }
    } catch (error) {
      console.error('Data export failed:', error);
      throw error;
    }
  }

  async exportDeals(filters) {
    // Implementation for deals export
    const { data: deals, error } = await supabase
      .from('deals')
      .select('*')
      .match(filters);

    if (error) throw error;
    return deals;
  }

  async exportUsers(filters) {
    // Implementation for users export
    return await this.getUsers(filters);
  }

  async exportAuditLogs(filters) {
    // Implementation for audit logs export
    return await this.getAuditLogs(filters);
  }

  // =============================================================================
  // MULTI-TENANT MANAGEMENT METHODS
  // =============================================================================

  // Feature flag management
  async updateFeatureFlag(organizationId, featureKey, enabled, config = {}) {
    if (!this.hasPermission(PERMISSIONS.MANAGE_ORGANIZATION)) {
      throw new Error('Insufficient permissions to manage features');
    }

    try {
      const { data, error } = await supabase
        .from('organization_features')
        .upsert({
          organization_id: organizationId,
          feature_key: featureKey,
          enabled,
          config
        })
        .select()
        .single();

      if (error) throw error;

      // Log feature flag update
      await this.logAuditEvent({
        type: 'feature_flag_updated',
        data: { organizationId, featureKey, enabled, config },
        ipAddress: 'client-ip',
        userAgent: navigator.userAgent
      });

      return data;
    } catch (error) {
      console.error('Failed to update feature flag:', error);
      throw error;
    }
  }

  async getFeatureFlags(organizationId) {
    try {
      const { data: features, error } = await supabase
        .from('organization_features')
        .select('*')
        .eq('organization_id', organizationId);

      if (error) throw error;

      // Convert to object for easier access
      const flags = {};
      features.forEach(feature => {
        flags[feature.feature_key] = {
          enabled: feature.enabled,
          config: feature.config
        };
      });

      return flags;
    } catch (error) {
      console.error('Failed to get feature flags:', error);
      throw error;
    }
  }

  async getOrganizations(filters = {}) {
    if (!this.hasPermission(PERMISSIONS.MANAGE_SYSTEM)) {
      throw new Error('Insufficient permissions to view organizations');
    }

    try {
      let query = supabase
        .from('organizations')
        .select(`
          *,
          user_profiles(count)
        `);

      // Apply filters
      if (filters.status) {
        query = query.eq('status', filters.status);
      }

      if (filters.subscriptionPlan) {
        query = query.eq('subscription_plan', filters.subscriptionPlan);
      }

      const { data: organizations, error } = await query;
      if (error) throw error;

      return organizations;
    } catch (error) {
      console.error('Failed to get organizations:', error);
      throw error;
    }
  }

  async createDefaultRoles(organizationId) {
    const defaultRoles = [
      { name: 'Super Admin', permissions: ['*'], description: 'Full system access' },
      { name: 'Admin', permissions: ROLE_PERMISSIONS[ROLES.ADMIN], description: 'Administrative access' },
      { name: 'Partner', permissions: ROLE_PERMISSIONS[ROLES.PARTNER], description: 'Partner level access' },
      { name: 'Manager', permissions: ROLE_PERMISSIONS[ROLES.MANAGER], description: 'Manager level access' },
      { name: 'Analyst', permissions: ROLE_PERMISSIONS[ROLES.ANALYST], description: 'Analyst level access' },
      { name: 'Viewer', permissions: ROLE_PERMISSIONS[ROLES.VIEWER], description: 'Read-only access' }
    ];

    try {
      const { error } = await supabase
        .from('roles')
        .insert(
          defaultRoles.map(role => ({
            organization_id: organizationId,
            name: role.name,
            description: role.description,
            permissions: role.permissions,
            is_system_role: true
          }))
        );

      if (error) throw error;
    } catch (error) {
      console.error('Failed to create default roles:', error);
      throw error;
    }
  }

  // White-label branding management
  async updateBranding(organizationId, brandingConfig) {
    if (!this.hasPermission(PERMISSIONS.MANAGE_BRANDING)) {
      throw new Error('Insufficient permissions to manage branding');
    }

    try {
      const { data: organization, error } = await supabase
        .from('organizations')
        .update({ branding_config: brandingConfig })
        .eq('id', organizationId)
        .select()
        .single();

      if (error) throw error;

      // Log branding update
      await this.logAuditEvent({
        type: 'branding_updated',
        data: { organizationId, brandingConfig },
        ipAddress: 'client-ip',
        userAgent: navigator.userAgent
      });

      return organization;
    } catch (error) {
      console.error('Failed to update branding:', error);
      throw error;
    }
  }

  // Tenant context management
  async switchTenant(organizationId) {
    if (!this.hasPermission(PERMISSIONS.MANAGE_SYSTEM)) {
      throw new Error('Insufficient permissions to switch tenants');
    }

    try {
      // Load new organization context
      await this.loadOrganization(this.currentUser.id, organizationId);
      
      // Log tenant switch
      await this.logAuditEvent({
        type: 'tenant_switched',
        data: { fromOrganization: this.organization?.id, toOrganization: organizationId },
        ipAddress: 'client-ip',
        userAgent: navigator.userAgent
      });

      return true;
    } catch (error) {
      console.error('Failed to switch tenant:', error);
      throw error;
    }
  }

  // API usage tracking
  async trackApiUsage(endpoint, method, statusCode, responseTime, requestSize, responseSize) {
    try {
      const { error } = await supabase
        .from('api_usage')
        .insert({
          organization_id: this.organization?.id,
          endpoint,
          method,
          user_id: this.currentUser?.id,
          status_code: statusCode,
          response_time_ms: responseTime,
          request_size: requestSize,
          response_size: responseSize
        });

      if (error) throw error;
    } catch (error) {
      console.error('Failed to track API usage:', error);
      // Don't throw error for usage tracking failures
    }
  }

  async getApiUsageStats(organizationId, timeRange = '24h') {
    if (!this.hasPermission(PERMISSIONS.VIEW_ANALYTICS)) {
      throw new Error('Insufficient permissions to view API usage');
    }

    try {
      const timeFilter = this.getTimeFilter(timeRange);
      
      const { data: usage, error } = await supabase
        .from('api_usage')
        .select('*')
        .eq('organization_id', organizationId)
        .gte('created_at', timeFilter)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate statistics
      const stats = {
        totalRequests: usage.length,
        averageResponseTime: usage.reduce((sum, req) => sum + req.response_time_ms, 0) / usage.length || 0,
        errorRate: usage.filter(req => req.status_code >= 400).length / usage.length || 0,
        endpointStats: {}
      };

      // Group by endpoint
      usage.forEach(req => {
        if (!stats.endpointStats[req.endpoint]) {
          stats.endpointStats[req.endpoint] = {
            count: 0,
            averageResponseTime: 0,
            errorCount: 0
          };
        }
        stats.endpointStats[req.endpoint].count++;
        stats.endpointStats[req.endpoint].averageResponseTime += req.response_time_ms;
        if (req.status_code >= 400) {
          stats.endpointStats[req.endpoint].errorCount++;
        }
      });

      // Calculate averages
      Object.keys(stats.endpointStats).forEach(endpoint => {
        const endpointStats = stats.endpointStats[endpoint];
        endpointStats.averageResponseTime = endpointStats.averageResponseTime / endpointStats.count;
        endpointStats.errorRate = endpointStats.errorCount / endpointStats.count;
      });

      return stats;
    } catch (error) {
      console.error('Failed to get API usage stats:', error);
      throw error;
    }
  }

  getTimeFilter(timeRange) {
    const now = new Date();
    switch (timeRange) {
      case '1h':
        return new Date(now.getTime() - 60 * 60 * 1000).toISOString();
      case '24h':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      default:
        return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    }
  }

  async loadTenantConfig() {
    if (this.organization) {
      try {
        const featureFlags = await this.getFeatureFlags(this.organization.id);
        this.tenantConfig = {
          features: featureFlags,
          branding: this.organization.branding_config || {},
          settings: this.organization.settings || {},
          subscription: {
            plan: this.organization.subscription_plan,
            status: this.organization.subscription_status,
            limits: {
              maxUsers: this.organization.max_users,
              maxDeals: this.organization.max_deals
            }
          }
        };
      } catch (error) {
        console.error('Failed to load tenant config:', error);
      }
    }
  }

  // Check if feature is enabled for current tenant
  isFeatureEnabled(featureKey) {
    return this.tenantConfig?.features?.[featureKey]?.enabled || false;
  }

  // Get feature configuration
  getFeatureConfig(featureKey) {
    return this.tenantConfig?.features?.[featureKey]?.config || {};
  }

  // Get tenant branding
  getTenantBranding() {
    return this.tenantConfig?.branding || {};
  }

  // Get subscription limits
  getSubscriptionLimits() {
    return this.tenantConfig?.subscription?.limits || {};
  }

  // Check subscription limits
  checkSubscriptionLimit(limitType, currentUsage) {
    const limits = this.getSubscriptionLimits();
    const limit = limits[limitType];
    return {
      withinLimit: !limit || currentUsage < limit,
      currentUsage,
      limit,
      percentageUsed: limit ? (currentUsage / limit) * 100 : 0
    };
  }
}

// Create singleton instance
export const enterpriseManager = new EnterpriseManager();

// Export utility functions
export const hasPermission = (permission) => enterpriseManager.hasPermission(permission);
export const hasAnyPermission = (permissions) => enterpriseManager.hasAnyPermission(permissions);
export const hasAllPermissions = (permissions) => enterpriseManager.hasAllPermissions(permissions);
export const getUserRole = () => enterpriseManager.getUserRole();
export const getUserPermissions = () => enterpriseManager.getUserPermissions();
export const getOrganization = () => enterpriseManager.getOrganization();
export const logAuditEvent = (event) => enterpriseManager.logAuditEvent(event);

// Multi-tenant utility functions
export const isFeatureEnabled = (featureKey) => enterpriseManager.isFeatureEnabled(featureKey);
export const getFeatureConfig = (featureKey) => enterpriseManager.getFeatureConfig(featureKey);
export const getTenantBranding = () => enterpriseManager.getTenantBranding();
export const getSubscriptionLimits = () => enterpriseManager.getSubscriptionLimits();
export const checkSubscriptionLimit = (limitType, currentUsage) => 
  enterpriseManager.checkSubscriptionLimit(limitType, currentUsage);
export const trackApiUsage = (endpoint, method, statusCode, responseTime, requestSize, responseSize) =>
  enterpriseManager.trackApiUsage(endpoint, method, statusCode, responseTime, requestSize, responseSize);