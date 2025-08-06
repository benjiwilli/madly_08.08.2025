import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const authMiddleware = async (req, res, next) => {
  try {
    // Skip auth for health checks and public routes
    if (req.path.startsWith('/health') || req.path.startsWith('/api/auth/login')) {
      return next();
    }

    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Missing or invalid authorization header'
      });
    }

    const token = authHeader.substring(7);

    try {
      // Verify JWT token with Supabase
      const { data: { user }, error } = await supabase.auth.getUser(token);
      
      if (error || !user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid or expired token'
        });
      }

      // Get user profile with tenant information
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select(`
          *,
          tenants (
            id,
            name,
            settings,
            is_active
          )
        `)
        .eq('id', user.id)
        .single();

      if (profileError || !profile) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'User profile not found'
        });
      }

      // Check if user's tenant is active
      if (!profile.tenants?.is_active) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Tenant account is inactive'
        });
      }

      // Attach user and tenant info to request
      req.user = {
        id: user.id,
        email: user.email,
        role: profile.role,
        tenantId: profile.tenant_id,
        tenant: profile.tenants,
        permissions: profile.permissions || [],
        isActive: profile.is_active
      };

      // Set tenant ID in header for downstream middleware
      req.headers['x-tenant-id'] = profile.tenant_id;

      next();
    } catch (jwtError) {
      console.error('JWT verification error:', jwtError);
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Token verification failed'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication service unavailable'
    });
  }
};

export const requireRole = (requiredRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const userRole = req.user.role;
    const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];

    if (!roles.includes(userRole)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
    }

    next();
  };
};

export const requirePermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const userPermissions = req.user.permissions || [];

    if (!userPermissions.includes(requiredPermission)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. Required permission: ${requiredPermission}`
      });
    }

    next();
  };
};

// Optional auth middleware for public/private hybrid endpoints
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No auth provided, continue without user context
      return next();
    }

    const token = authHeader.substring(7);

    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (!error && user) {
      // Get user profile if token is valid
      const { data: profile } = await supabase
        .from('users')
        .select(`
          *,
          tenants (
            id,
            name,
            settings,
            is_active
          )
        `)
        .eq('id', user.id)
        .single();

      if (profile && profile.tenants?.is_active) {
        req.user = {
          id: user.id,
          email: user.email,
          role: profile.role,
          tenantId: profile.tenant_id,
          tenant: profile.tenants,
          permissions: profile.permissions || [],
          isActive: profile.is_active
        };
        
        req.headers['x-tenant-id'] = profile.tenant_id;
      }
    }

    next();
  } catch (error) {
    // Log error but continue without auth context
    console.error('Optional auth middleware error:', error);
    next();
  }
};