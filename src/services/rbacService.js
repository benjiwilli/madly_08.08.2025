import { auditService } from './auditService';

class RBACService {
  constructor() {
    this.roles = new Map();
    this.permissions = new Map();
    this.userRoles = new Map();
    this.dealPermissions = new Map();
    this.resourcePolicies = new Map();
    
    this.initializeDefaultRoles();
    this.initializePermissions();
  }

  // Initialize default role hierarchy
  initializeDefaultRoles() {
    // System-wide roles
    this.roles.set('admin', {
      id: 'admin',
      name: 'Platform Administrator',
      description: 'Full platform access and management',
      level: 100,
      permissions: ['*'], // All permissions
      inherits: []
    });

    this.roles.set('compliance_officer', {
      id: 'compliance_officer',
      name: 'Compliance Officer',
      description: 'Compliance and audit oversight',
      level: 90,
      permissions: [
        'audit.view', 'audit.export', 'compliance.manage',
        'deal.view_all', 'deal.audit', 'user.audit'
      ],
      inherits: []
    });

    // Deal-specific roles
    this.roles.set('deal_owner', {
      id: 'deal_owner',
      name: 'Deal Owner',
      description: 'Full control over assigned deals',
      level: 80,
      permissions: [
        'deal.manage', 'deal.delete', 'deal.share',
        'valuation.manage', 'document.manage', 'team.manage'
      ],
      inherits: []
    });

    this.roles.set('senior_analyst', {
      id: 'senior_analyst',
      name: 'Senior Analyst',
      description: 'Advanced analysis and valuation capabilities',
      level: 70,
      permissions: [
        'deal.edit', 'deal.create', 'valuation.create',
        'valuation.edit', 'document.upload', 'document.edit',
        'financial_model.create', 'financial_model.edit'
      ],
      inherits: ['analyst']
    });

    this.roles.set('analyst', {
      id: 'analyst',
      name: 'Analyst',
      description: 'Basic analysis and data entry',
      level: 60,
      permissions: [
        'deal.view', 'deal.comment', 'valuation.view',
        'document.view', 'document.comment', 'financial_model.view'
      ],
      inherits: ['viewer']
    });

    this.roles.set('viewer', {
      id: 'viewer',
      name: 'Viewer',
      description: 'Read-only access to assigned deals',
      level: 50,
      permissions: [
        'deal.view', 'document.view', 'valuation.view'
      ],
      inherits: []
    });

    this.roles.set('external_advisor', {
      id: 'external_advisor',
      name: 'External Advisor',
      description: 'Limited access for external consultants',
      level: 40,
      permissions: [
        'deal.view_limited', 'document.view_limited'
      ],
      inherits: []
    });
  }

  // Initialize permission definitions
  initializePermissions() {
    const permissions = [
      // Deal permissions
      { id: 'deal.view', name: 'View Deal', category: 'deal', sensitivity: 'medium' },
      { id: 'deal.view_limited', name: 'View Deal (Limited)', category: 'deal', sensitivity: 'low' },
      { id: 'deal.view_all', name: 'View All Deals', category: 'deal', sensitivity: 'high' },
      { id: 'deal.create', name: 'Create Deal', category: 'deal', sensitivity: 'medium' },
      { id: 'deal.edit', name: 'Edit Deal', category: 'deal', sensitivity: 'high' },
      { id: 'deal.manage', name: 'Manage Deal', category: 'deal', sensitivity: 'high' },
      { id: 'deal.delete', name: 'Delete Deal', category: 'deal', sensitivity: 'critical' },
      { id: 'deal.share', name: 'Share Deal', category: 'deal', sensitivity: 'high' },
      { id: 'deal.comment', name: 'Comment on Deal', category: 'deal', sensitivity: 'low' },
      { id: 'deal.audit', name: 'Audit Deal Activities', category: 'deal', sensitivity: 'high' },

      // Valuation permissions
      { id: 'valuation.view', name: 'View Valuations', category: 'valuation', sensitivity: 'medium' },
      { id: 'valuation.create', name: 'Create Valuations', category: 'valuation', sensitivity: 'high' },
      { id: 'valuation.edit', name: 'Edit Valuations', category: 'valuation', sensitivity: 'high' },
      { id: 'valuation.approve', name: 'Approve Valuations', category: 'valuation', sensitivity: 'critical' },
      { id: 'valuation.export', name: 'Export Valuations', category: 'valuation', sensitivity: 'high' },

      // Document permissions
      { id: 'document.view', name: 'View Documents', category: 'document', sensitivity: 'medium' },
      { id: 'document.view_limited', name: 'View Documents (Limited)', category: 'document', sensitivity: 'low' },
      { id: 'document.upload', name: 'Upload Documents', category: 'document', sensitivity: 'medium' },
      { id: 'document.edit', name: 'Edit Documents', category: 'document', sensitivity: 'high' },
      { id: 'document.manage', name: 'Manage Documents', category: 'document', sensitivity: 'high' },
      { id: 'document.comment', name: 'Comment on Documents', category: 'document', sensitivity: 'low' },

      // Financial Model permissions
      { id: 'financial_model.view', name: 'View Financial Models', category: 'model', sensitivity: 'medium' },
      { id: 'financial_model.create', name: 'Create Financial Models', category: 'model', sensitivity: 'high' },
      { id: 'financial_model.edit', name: 'Edit Financial Models', category: 'model', sensitivity: 'high' },
      { id: 'financial_model.validate', name: 'Validate Financial Models', category: 'model', sensitivity: 'high' },

      // Team permissions
      { id: 'team.manage', name: 'Manage Team Access', category: 'team', sensitivity: 'high' },
      { id: 'team.invite', name: 'Invite Team Members', category: 'team', sensitivity: 'medium' },

      // Audit permissions
      { id: 'audit.view', name: 'View Audit Logs', category: 'audit', sensitivity: 'high' },
      { id: 'audit.export', name: 'Export Audit Data', category: 'audit', sensitivity: 'critical' },

      // Compliance permissions
      { id: 'compliance.manage', name: 'Manage Compliance', category: 'compliance', sensitivity: 'critical' },

      // User permissions
      { id: 'user.audit', name: 'Audit User Activities', category: 'user', sensitivity: 'high' }
    ];

    permissions.forEach(permission => {
      this.permissions.set(permission.id, permission);
    });
  }

  // Assign role to user for specific deal
  assignDealRole(userId, dealId, roleId, assignedBy, expirationDate = null) {
    const role = this.roles.get(roleId);
    if (!role) {
      throw new Error(`Role ${roleId} not found`);
    }

    const dealKey = `${dealId}:${userId}`;
    const assignment = {
      userId,
      dealId,
      roleId,
      roleName: role.name,
      assignedBy,
      assignedAt: new Date().toISOString(),
      expirationDate,
      isActive: true,
      conditions: []
    };

    this.dealPermissions.set(dealKey, assignment);

    // Log role assignment
    auditService.logUserAction('role_assignment', {
      targetUserId: userId,
      roleId,
      dealId,
      assignedBy,
      expirationDate,
      dataClassification: 'secret'
    });

    return assignment;
  }

  // Check if user has specific permission for a deal
  hasPermission(userId, dealId, permission, context = {}) {
    try {
      // Admin always has all permissions
      if (this.hasSystemRole(userId, 'admin')) {
        return { granted: true, reason: 'admin_override' };
      }

      // Get user's deal-specific role
      const dealKey = `${dealId}:${userId}`;
      const assignment = this.dealPermissions.get(dealKey);

      if (!assignment || !assignment.isActive) {
        return { granted: false, reason: 'no_deal_access' };
      }

      // Check expiration
      if (assignment.expirationDate && new Date() > new Date(assignment.expirationDate)) {
        this.dealPermissions.delete(dealKey);
        return { granted: false, reason: 'access_expired' };
      }

      // Get role permissions
      const rolePermissions = this.getRolePermissions(assignment.roleId);
      
      // Check wildcard permission
      if (rolePermissions.includes('*')) {
        return { granted: true, reason: 'wildcard_permission' };
      }

      // Check specific permission
      if (rolePermissions.includes(permission)) {
        // Additional context-based checks
        const contextCheck = this.checkPermissionContext(permission, context, assignment);
        if (!contextCheck.granted) {
          return contextCheck;
        }

        // Log permission check
        auditService.logUserAction('permission_check', {
          permission,
          dealId,
          result: 'granted',
          roleId: assignment.roleId
        });

        return { granted: true, reason: 'role_permission', role: assignment.roleId };
      }

      return { granted: false, reason: 'insufficient_permissions' };

    } catch (error) {
      // Log permission check failure
      auditService.logUserAction('permission_check_error', {
        permission,
        dealId,
        error: error.message,
        result: 'error'
      });

      return { granted: false, reason: 'permission_check_error', error: error.message };
    }
  }

  // Check if user has system-wide role
  hasSystemRole(userId, roleId) {
    const userRole = this.userRoles.get(userId);
    return userRole && (userRole.includes(roleId) || userRole.includes('admin'));
  }

  // Get all permissions for a role (including inherited)
  getRolePermissions(roleId) {
    const role = this.roles.get(roleId);
    if (!role) return [];

    let permissions = [...role.permissions];

    // Add inherited permissions
    role.inherits.forEach(inheritedRoleId => {
      const inheritedPermissions = this.getRolePermissions(inheritedRoleId);
      permissions = [...permissions, ...inheritedPermissions];
    });

    return [...new Set(permissions)]; // Remove duplicates
  }

  // Check permission context (time-based, data sensitivity, etc.)
  checkPermissionContext(permission, context, assignment) {
    const permissionDef = this.permissions.get(permission);
    if (!permissionDef) {
      return { granted: false, reason: 'unknown_permission' };
    }

    // Check data sensitivity restrictions
    if (context.dataClassification) {
      const allowed = this.checkDataClassificationAccess(
        assignment.roleId, 
        context.dataClassification
      );
      if (!allowed) {
        return { granted: false, reason: 'insufficient_data_clearance' };
      }
    }

    // Check time-based restrictions (e.g., no critical operations outside business hours)
    if (permissionDef.sensitivity === 'critical' && context.enforceBusinessHours) {
      const now = new Date();
      const hour = now.getHours();
      const isWeekend = now.getDay() === 0 || now.getDay() === 6;
      
      if (isWeekend || hour < 9 || hour > 17) {
        return { granted: false, reason: 'outside_business_hours' };
      }
    }

    // Check IP-based restrictions
    if (context.ipAddress && assignment.conditions.some(c => c.type === 'ip_restriction')) {
      const ipRestriction = assignment.conditions.find(c => c.type === 'ip_restriction');
      if (!this.checkIPAccess(context.ipAddress, ipRestriction.allowedIPs)) {
        return { granted: false, reason: 'ip_restriction' };
      }
    }

    return { granted: true };
  }

  // Check data classification access
  checkDataClassificationAccess(roleId, dataClassification) {
    const role = this.roles.get(roleId);
    if (!role) return false;

    const clearanceLevels = {
      'public': 10,
      'internal': 20,
      'confidential': 40,
      'restricted': 60,
      'secret': 80
    };

    const roleClearance = {
      'admin': 100,
      'compliance_officer': 90,
      'deal_owner': 80,
      'senior_analyst': 60,
      'analyst': 40,
      'viewer': 40,
      'external_advisor': 20
    };

    const requiredLevel = clearanceLevels[dataClassification] || 100;
    const userLevel = roleClearance[roleId] || 0;

    return userLevel >= requiredLevel;
  }

  // Check IP access
  checkIPAccess(userIP, allowedIPs) {
    if (!allowedIPs || allowedIPs.length === 0) return true;
    return allowedIPs.some(allowedIP => {
      // Simple IP matching - in production, use proper CIDR matching
      return userIP === allowedIP || allowedIP === '*';
    });
  }

  // Get user's permissions for a specific deal
  getUserDealPermissions(userId, dealId) {
    const dealKey = `${dealId}:${userId}`;
    const assignment = this.dealPermissions.get(dealKey);

    if (!assignment || !assignment.isActive) {
      return {
        role: null,
        permissions: [],
        restrictions: []
      };
    }

    const permissions = this.getRolePermissions(assignment.roleId);
    const role = this.roles.get(assignment.roleId);

    return {
      role: role ? {
        id: role.id,
        name: role.name,
        level: role.level
      } : null,
      permissions,
      restrictions: assignment.conditions || [],
      assignment: {
        assignedAt: assignment.assignedAt,
        assignedBy: assignment.assignedBy,
        expirationDate: assignment.expirationDate
      }
    };
  }

  // Get all users with access to a deal
  getDealUsers(dealId) {
    const users = [];
    
    for (const [key, assignment] of this.dealPermissions) {
      if (assignment.dealId === dealId && assignment.isActive) {
        const role = this.roles.get(assignment.roleId);
        users.push({
          userId: assignment.userId,
          role: {
            id: assignment.roleId,
            name: role ? role.name : 'Unknown',
            level: role ? role.level : 0
          },
          assignedAt: assignment.assignedAt,
          assignedBy: assignment.assignedBy,
          expirationDate: assignment.expirationDate
        });
      }
    }

    return users.sort((a, b) => b.role.level - a.role.level);
  }

  // Revoke user access to deal
  revokeDealAccess(userId, dealId, revokedBy, reason = '') {
    const dealKey = `${dealId}:${userId}`;
    const assignment = this.dealPermissions.get(dealKey);

    if (assignment) {
      assignment.isActive = false;
      assignment.revokedAt = new Date().toISOString();
      assignment.revokedBy = revokedBy;
      assignment.revocationReason = reason;

      // Log access revocation
      auditService.logUserAction('access_revocation', {
        targetUserId: userId,
        dealId,
        revokedBy,
        reason,
        dataClassification: 'secret'
      });

      return true;
    }

    return false;
  }

  // Update role for existing assignment
  updateDealRole(userId, dealId, newRoleId, updatedBy) {
    const dealKey = `${dealId}:${userId}`;
    const assignment = this.dealPermissions.get(dealKey);

    if (!assignment || !assignment.isActive) {
      throw new Error('No active assignment found');
    }

    const oldRoleId = assignment.roleId;
    const newRole = this.roles.get(newRoleId);
    
    if (!newRole) {
      throw new Error(`Role ${newRoleId} not found`);
    }

    assignment.roleId = newRoleId;
    assignment.roleName = newRole.name;
    assignment.lastUpdated = new Date().toISOString();
    assignment.updatedBy = updatedBy;

    // Log role update
    auditService.logUserAction('role_update', {
      targetUserId: userId,
      dealId,
      oldRoleId,
      newRoleId,
      updatedBy,
      dataClassification: 'secret'
    });

    return assignment;
  }

  // Add conditional restrictions to role assignment
  addRoleCondition(userId, dealId, condition) {
    const dealKey = `${dealId}:${userId}`;
    const assignment = this.dealPermissions.get(dealKey);

    if (!assignment || !assignment.isActive) {
      throw new Error('No active assignment found');
    }

    if (!assignment.conditions) {
      assignment.conditions = [];
    }

    assignment.conditions.push({
      ...condition,
      addedAt: new Date().toISOString()
    });

    return assignment;
  }

  // Generate access report for compliance
  generateAccessReport(dealId, options = {}) {
    const dealUsers = this.getDealUsers(dealId);
    const report = {
      dealId,
      generatedAt: new Date().toISOString(),
      generatedBy: options.generatedBy || 'system',
      summary: {
        totalUsers: dealUsers.length,
        activeUsers: dealUsers.filter(u => !u.expirationDate || new Date(u.expirationDate) > new Date()).length,
        roleDistribution: {}
      },
      users: dealUsers,
      complianceChecks: {
        segregationOfDuties: this.checkSegregationOfDuties(dealUsers),
        minimumAccess: this.checkMinimumAccessPrinciple(dealUsers),
        regularReview: this.checkRegularReview(dealUsers)
      }
    };

    // Calculate role distribution
    dealUsers.forEach(user => {
      const roleId = user.role.id;
      report.summary.roleDistribution[roleId] = (report.summary.roleDistribution[roleId] || 0) + 1;
    });

    return report;
  }

  // Check segregation of duties
  checkSegregationOfDuties(users) {
    // Check for conflicts like same user having both approval and execution rights
    const conflicts = [];
    
    users.forEach(user => {
      const permissions = this.getRolePermissions(user.role.id);
      
      // Example: User shouldn't have both create and approve permissions
      if (permissions.includes('valuation.create') && permissions.includes('valuation.approve')) {
        conflicts.push({
          userId: user.userId,
          conflict: 'valuation_create_approve',
          message: 'User has both valuation creation and approval permissions'
        });
      }
    });

    return {
      compliant: conflicts.length === 0,
      conflicts
    };
  }

  // Check minimum access principle
  checkMinimumAccessPrinciple(users) {
    // Analyze if users have more permissions than necessary
    const recommendations = [];
    
    users.forEach(user => {
      const permissions = this.getRolePermissions(user.role.id);
      
      // Example checks for excessive permissions
      if (user.role.id === 'viewer' && permissions.includes('deal.edit')) {
        recommendations.push({
          userId: user.userId,
          recommendation: 'Consider reducing permissions for viewer role'
        });
      }
    });

    return {
      compliant: recommendations.length === 0,
      recommendations
    };
  }

  // Check regular review compliance
  checkRegularReview(users) {
    const reviewPeriod = 90; // 90 days
    const now = new Date();
    const overdue = [];

    users.forEach(user => {
      const assignedDate = new Date(user.assignedAt);
      const daysSinceAssignment = (now - assignedDate) / (1000 * 60 * 60 * 24);
      
      if (daysSinceAssignment > reviewPeriod) {
        overdue.push({
          userId: user.userId,
          daysSinceAssignment: Math.floor(daysSinceAssignment),
          lastReviewDate: user.assignedAt
        });
      }
    });

    return {
      compliant: overdue.length === 0,
      overdueReviews: overdue,
      reviewPeriodDays: reviewPeriod
    };
  }
}

export const rbacService = new RBACService();
export default rbacService;