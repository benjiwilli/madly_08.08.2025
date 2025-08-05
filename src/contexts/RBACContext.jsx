// Enterprise Security & User Management
// Role-Based Access Control (RBAC) System

import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';

// Define user roles and permissions
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ORG_ADMIN: 'org_admin', 
  DEAL_MANAGER: 'deal_manager',
  ANALYST: 'analyst',
  VIEWER: 'viewer'
};

export const PERMISSIONS = {
  // Deal Management
  CREATE_DEALS: 'create_deals',
  EDIT_DEALS: 'edit_deals',
  DELETE_DEALS: 'delete_deals',
  VIEW_DEALS: 'view_deals',
  
  // Financial Models
  CREATE_MODELS: 'create_models',
  EDIT_MODELS: 'edit_models',
  DELETE_MODELS: 'delete_models',
  VIEW_MODELS: 'view_models',
  
  // User Management
  MANAGE_USERS: 'manage_users',
  MANAGE_ROLES: 'manage_roles',
  VIEW_USERS: 'view_users',
  
  // Organization
  MANAGE_ORG: 'manage_org',
  VIEW_ORG_ANALYTICS: 'view_org_analytics',
  MANAGE_INTEGRATIONS: 'manage_integrations',
  
  // Audit & Compliance
  VIEW_AUDIT_LOGS: 'view_audit_logs',
  EXPORT_DATA: 'export_data',
  MANAGE_COMPLIANCE: 'manage_compliance'
};

// Role-Permission Matrix
export const ROLE_PERMISSIONS = {
  [USER_ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [USER_ROLES.ORG_ADMIN]: [
    PERMISSIONS.CREATE_DEALS,
    PERMISSIONS.EDIT_DEALS,
    PERMISSIONS.DELETE_DEALS,
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.CREATE_MODELS,
    PERMISSIONS.EDIT_MODELS,
    PERMISSIONS.DELETE_MODELS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.MANAGE_ORG,
    PERMISSIONS.VIEW_ORG_ANALYTICS,
    PERMISSIONS.MANAGE_INTEGRATIONS,
    PERMISSIONS.VIEW_AUDIT_LOGS,
    PERMISSIONS.EXPORT_DATA
  ],
  [USER_ROLES.DEAL_MANAGER]: [
    PERMISSIONS.CREATE_DEALS,
    PERMISSIONS.EDIT_DEALS,
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.CREATE_MODELS,
    PERMISSIONS.EDIT_MODELS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.EXPORT_DATA
  ],
  [USER_ROLES.ANALYST]: [
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.CREATE_MODELS,
    PERMISSIONS.EDIT_MODELS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.VIEW_USERS
  ],
  [USER_ROLES.VIEWER]: [
    PERMISSIONS.VIEW_DEALS,
    PERMISSIONS.VIEW_MODELS,
    PERMISSIONS.VIEW_USERS
  ]
};

// RBAC Context
const RBACContext = createContext();

export const useRBAC = () => {
  const context = useContext(RBACContext);
  if (!context) {
    throw new Error('useRBAC must be used within an RBACProvider');
  }
  return context;
};

export const RBACProvider = ({ children }) => {
  const [userRole, setUserRole] = useState(null);
  const [userPermissions, setUserPermissions] = useState([]);
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserRoleAndPermissions();
  }, []);

  const loadUserRoleAndPermissions = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Get user profile with role and organization
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*, organizations(*)')
          .eq('user_id', user.id)
          .single();

        if (profile) {
          setUserRole(profile.role);
          setUserPermissions(ROLE_PERMISSIONS[profile.role] || []);
          setOrganization(profile.organizations);
        }
      }
    } catch (error) {
      console.error('Error loading user role:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (permission) => {
    return userPermissions.includes(permission);
  };

  const hasRole = (role) => {
    return userRole === role;
  };

  const hasAnyRole = (roles) => {
    return roles.includes(userRole);
  };

  const canAccess = (requiredPermissions = []) => {
    return requiredPermissions.every(permission => hasPermission(permission));
  };

  const value = {
    userRole,
    userPermissions,
    organization,
    loading,
    hasPermission,
    hasRole,
    hasAnyRole,
    canAccess,
    USER_ROLES,
    PERMISSIONS
  };

  return (
    <RBACContext.Provider value={value}>
      {children}
    </RBACContext.Provider>
  );
};

// Higher-Order Component for Route Protection
export const withRBAC = (WrappedComponent, requiredPermissions = []) => {
  return function RBACProtectedComponent(props) {
    const { canAccess, loading } = useRBAC();

    if (loading) {
      return <div className="flex items-center justify-center h-64">Loading...</div>;
    }

    if (!canAccess(requiredPermissions)) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600">You don't have permission to access this resource.</p>
          </div>
        </div>
      );
    }

    return <WrappedComponent {...props} />;
  };
};

// Permission-based conditional rendering component
export const PermissionGate = ({ permissions = [], fallback = null, children }) => {
  const { canAccess } = useRBAC();

  if (!canAccess(permissions)) {
    return fallback;
  }

  return children;
};

// Role-based conditional rendering component  
export const RoleGate = ({ roles = [], fallback = null, children }) => {
  const { hasAnyRole } = useRBAC();

  if (!hasAnyRole(roles)) {
    return fallback;
  }

  return children;
};

export default RBACProvider;
