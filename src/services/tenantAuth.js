/**
 * Tenant-Aware Authentication Service
 * Phase 7.1: Multi-tenant authentication with organization context
 * Handles tenant-scoped user authentication and authorization
 */

import { supabase } from '../utils/supabase.js';
import { multiTenantDB } from './multiTenantDatabase.js';
import { tenantRouter } from './tenantRouting.js';

class TenantAuthService {
  constructor() {
    this.currentUser = null;
    this.currentTenant = null;
    this.sessionCache = new Map();
  }

  /**
   * Initialize authentication service
   */
  async initialize() {
    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (event, session) => {
      await this.handleAuthStateChange(event, session);
    });

    // Get initial session
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      await this.handleAuthStateChange('SIGNED_IN', session);
    }
  }

  /**
   * Handle authentication state changes
   * @param {string} event - Auth event
   * @param {Object} session - Session object
   */
  async handleAuthStateChange(event, session) {
    try {
      if (event === 'SIGNED_IN' && session) {
        await this.establishTenantSession(session);
      } else if (event === 'SIGNED_OUT') {
        await this.clearTenantSession();
      }
    } catch (error) {
      console.error('Error handling auth state change:', error);
    }
  }

  /**
   * Establish tenant-aware session
   * Overloads:
   *  - establishTenantSession(session)
   *  - establishTenantSession(userId, tenantId)
   */
  async establishTenantSession(sessionOrUserId, maybeTenantId) {
    try {
      const isOverloaded = typeof sessionOrUserId === 'string' && typeof maybeTenantId === 'string';
      const session = isOverloaded
        ? { user: { id: sessionOrUserId } }
        : sessionOrUserId;

      // Get user profile with tenant information
      const { data: profile, error } = await supabase
        .from('profiles')
        .select(`
          *,
          organization:organizations (
            id,
            name,
            subdomain,
            status,
            subscription_plan
          )
        `)
        .eq('id', session.user.id)
        .single();

      if (error) {
        throw new Error(`Failed to get user profile: ${error.message}`);
      }

      this.currentUser = {
        ...session.user,
        ...profile,
        tenant_id: profile.tenant_id
      };

      // Resolve tenant from routing or user profile
      const routingTenant = await tenantRouter.resolveTenantFromDomain?.();
      const userTenant = profile.tenant_id;
      const explicitTenant = isOverloaded ? maybeTenantId : null;

      // Validate tenant access
      await this.validateTenantAccess(routingTenant, userTenant);

      // Set tenant context
      const activeTenant = explicitTenant || routingTenant || userTenant;
      if (activeTenant) {
        this.currentTenant = activeTenant;
        await multiTenantDB.setTenantContext(activeTenant, session.user.id);
      }

      // Cache session
      this.sessionCache.set(session.user.id, {
        profile,
        tenantId: activeTenant,
        timestamp: Date.now()
      });

      return { success: true, tenantId: this.currentTenant, userId: this.currentUser?.id ?? session.user.id };
    } catch (error) {
      console.error('Error establishing tenant session:', error);
      return { success: false, error: String(error?.message || error) };
    }
  }

  /**
   * Validate user access to tenant
   * @param {string} routingTenant - Tenant from domain routing
   * @param {string} userTenant - User's default tenant
   */
  async validateTenantAccess(routingTenant, userTenant) {
    // If accessing via subdomain/custom domain
    if (routingTenant) {
      // Check if user has access to this tenant
      const hasAccess = await this.checkUserTenantAccess(this.currentUser.id, routingTenant);
      
      if (!hasAccess && routingTenant !== userTenant) {
        throw new Error('Access denied: User does not have access to this organization');
      }
    }
  }

  /**
   * Check if user has access to specific tenant
   * @param {string} userId - User ID
   * @param {string} tenantId - Tenant ID
   * @returns {Promise<boolean>} Has access
   */
  async checkUserTenantAccess(userId, tenantId) {
    try {
      const { data: membership, error } = await supabase
        .from('user_tenant_memberships')
        .select('role, status')
        .eq('user_id', userId)
        .eq('tenant_id', tenantId)
        .eq('status', 'active')
        .single();

      return !error && membership;
    } catch (error) {
      return false;
    }
  }

  /**
   * Clear tenant session
   */
  async clearTenantSession() {
    this.currentUser = null;
    this.currentTenant = null;
    this.sessionCache.clear();
    multiTenantDB.clearTenantContext();
  }

  /**
   * Sign in with tenant context
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} tenantId - Optional tenant context
   * @returns {Promise<Object>} Sign in result
   */
  async signIn(email, password, tenantId = null) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        throw error;
      }

      // If tenant specified, validate access
      if (tenantId) {
        const hasAccess = await this.checkUserTenantAccess(data.user.id, tenantId);
        if (!hasAccess) {
          await supabase.auth.signOut();
          throw new Error('Access denied to specified organization');
        }
      }

      return data;
    } catch (error) {
      throw new Error(`Sign in failed: ${error.message}`);
    }
  }

  /**
   * Sign up with tenant invitation
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {Object} inviteData - Invitation data
   * @returns {Promise<Object>} Sign up result
   */
  async signUpWithInvite(email, password, inviteData) {
    try {
      // Validate invitation
      const invitation = await this.validateInvitation(inviteData.token);
      
      if (!invitation) {
        throw new Error('Invalid or expired invitation');
      }

      // Sign up user
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            tenant_id: invitation.tenant_id,
            role: invitation.role,
            invited_by: invitation.invited_by
          }
        }
      });

      if (error) {
        throw error;
      }

      // Create tenant membership
      await this.createTenantMembership(
        data.user.id,
        invitation.tenant_id,
        invitation.role
      );

      // Mark invitation as used
      await this.markInvitationUsed(inviteData.token);

      return data;
    } catch (error) {
      throw new Error(`Sign up failed: ${error.message}`);
    }
  }

  /**
   * Validate invitation token
   * @param {string} token - Invitation token
   * @returns {Promise<Object|null>} Invitation data
   */
  async validateInvitation(token) {
    try {
      const { data: invitation, error } = await supabase
        .from('tenant_invitations')
        .select(`
          *,
          organization:organizations (name, status)
        `)
        .eq('token', token)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .single();

      if (error || !invitation) {
        return { valid: false, error: error?.message || 'invalid_or_expired' };
      }
      return {
        valid: true,
        email: invitation.email,
        tenantId: invitation.tenant_id,
        role: invitation.role,
        token: invitation.token,
        invitation
      };
    } catch (error) {
      return { valid: false, error: String(error?.message || error) };
    }
  }

  /**
   * Create tenant membership for user
   * @param {string} userId - User ID
   * @param {string} tenantId - Tenant ID
   * @param {string} role - User role
   * @returns {Promise<Object>} Membership data
   */
  async createTenantMembership(userId, tenantId, role) {
    const { data, error } = await supabase
      .from('user_tenant_memberships')
      .insert({
        user_id: userId,
        tenant_id: tenantId,
        role,
        status: 'active',
        joined_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create membership: ${error.message}`);
    }

    return data;
  }

  /**
   * Mark invitation as used
   * @param {string} token - Invitation token
   */
  async markInvitationUsed(token) {
    await supabase
      .from('tenant_invitations')
      .update({
        status: 'accepted',
        used_at: new Date().toISOString()
      })
      .eq('token', token);
  }

  /**
   * Switch tenant context
   * @param {string} tenantId - Target tenant ID
   * @returns {Promise<boolean>} Switch success
   */
  async switchTenant(tenantId) {
    try {
      if (!this.currentUser) {
        throw new Error('User not authenticated');
      }

      // Check access to target tenant
      const hasAccess = await this.checkUserTenantAccess(this.currentUser.id, tenantId);
      
      if (!hasAccess) {
        throw new Error('Access denied to specified organization');
      }

      // Update tenant context
      this.currentTenant = tenantId;
      multiTenantDB.setTenantContext(tenantId);

      // Update session cache
      const cached = this.sessionCache.get(this.currentUser.id);
      if (cached) {
        cached.tenantId = tenantId;
        cached.timestamp = Date.now();
      }

      return { success: true, tenantId };
    } catch (error) {
      console.error('Error switching tenant:', error);
      return { success: false, error: String(error?.message || error) };
    }
  }

  /**
   * Get user's tenant memberships
   * @returns {Promise<Array>} Tenant memberships
   */
  async getUserTenantMemberships() {
    if (!this.currentUser) {
      return [];
    }

    try {
      const { data: memberships, error } = await supabase
        .from('user_tenant_memberships')
        .select(`
          *,
          organization:organizations (
            id,
            name,
            subdomain,
            status
          )
        `)
        .eq('user_id', this.currentUser.id)
        .eq('status', 'active');

      return error ? [] : memberships;
    } catch (error) {
      console.error('Error getting tenant memberships:', error);
      return [];
    }
  }

  /**
   * Invite user to tenant
   * @param {string} email - User email
   * @param {string} tenantId - Tenant ID
   * @param {string} role - User role
   * @param {string} invitedBy - Inviter user ID
   * @returns {Promise<Object>} Invitation result
   */
  async inviteUserToTenant(email, tenantId, role, invitedBy) {
    try {
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .single();

      // Generate invitation token
      const token = this.generateInvitationToken();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      // Create invitation
      const { data: invitation, error } = await supabase
        .from('tenant_invitations')
        .insert({
          email,
          tenant_id: tenantId,
          role,
          token,
          invited_by: invitedBy,
          expires_at: expiresAt.toISOString(),
          status: 'pending'
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to create invitation: ${error.message}`);
      }

      // Send invitation email (placeholder)
      await this.sendInvitationEmail(email, invitation, existingUser ? 'existing' : 'new');

      return {
        success: true,
        invitation,
        invitationUrl: this.generateInvitationUrl(token)
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate invitation token
   * @returns {string} Invitation token
   */
  generateInvitationToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `inv_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  }

  /**
   * Generate invitation URL
   * @param {string} token - Invitation token
   * @returns {string} Invitation URL
   */
  generateInvitationUrl(token) {
    const baseUrl = (typeof window !== 'undefined' && window.location?.origin) ? window.location.origin : 'http://localhost';
    return `${baseUrl}/invite/${token}`;
  }

  /**
   * Get current tenant object
   */
  async getCurrentTenant() {
    return { id: this.currentTenant };
  }

  /**
   * Send invitation email
   * @param {string} email - Recipient email
   * @param {Object} invitation - Invitation data
   * @param {string} userType - 'new' or 'existing'
   */
  async sendInvitationEmail(email, invitation, userType) {
    // Placeholder for email service integration
    console.log('Sending invitation email:', {
      to: email,
      type: userType,
      invitation
    });
  }

  /**
   * Get current user and tenant context
   * @returns {Object} Auth context
   */
  getAuthContext() {
    return {
      user: this.currentUser,
      tenant: this.currentTenant,
      isAuthenticated: !!this.currentUser,
      hasTenantAccess: !!this.currentTenant
    };
  }

  /**
   * Check if user has specific permission
   * @param {string} permission - Permission to check
   * @returns {boolean} Has permission
   */
  hasPermission(permission) {
    if (!this.currentUser) {
      return false;
    }

    // Super admin has all permissions
    if (this.currentUser.role === 'super_admin') {
      return true;
    }

    // Check tenant-specific permissions
    // This would integrate with the enterprise permission system
    return this.checkTenantPermission(permission);
  }

  /**
   * Check tenant-specific permission
   * @param {string} permission - Permission to check
   * @returns {boolean} Has permission
   */
  checkTenantPermission(permission) {
    // Placeholder for permission checking logic
    const userRole = this.currentUser?.role || 'viewer';
    const rolePermissions = {
      'admin': ['all'],
      'manager': ['manage_deals', 'view_analytics', 'manage_models'],
      'analyst': ['view_deals', 'create_deals', 'view_models'],
      'viewer': ['view_deals', 'view_models']
    };

    const permissions = rolePermissions[userRole] || [];
    return permissions.includes('all') || permissions.includes(permission);
  }

  /**
   * Refresh authentication context
   */
  async refresh() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      await this.establishTenantSession(session);
    }
  }
}

// Create singleton instance
export const tenantAuth = new TenantAuthService();
export default TenantAuthService;
