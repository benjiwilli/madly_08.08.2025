import { cacheManager } from '../../src/infrastructure/cache/CacheManager.js';

export const tenantMiddleware = async (req, res, next) => {
  try {
    // Skip for auth routes and health checks
    if (req.path.startsWith('/api/auth') || req.path.startsWith('/health')) {
      return next();
    }

    // Determine tenant ID (prefer verified user context)
    const tenantId = req.user?.tenantId ||
                    req.headers['x-tenant-id'] || 
                    req.query.tenantId || 
                    req.body?.tenantId;

    if (!tenantId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Tenant ID is required'
      });
    }

    // Validate tenant ID format (UUID)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(tenantId)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Invalid tenant ID format'
      });
    }

    // Check if tenant is cached
    let tenantInfo = await cacheManager.get(tenantId, 'tenant_info', 'tenant_data');

    if (!tenantInfo) {
      // Fetch tenant info from database
      const { connectionManager } = await import('../../src/infrastructure/database/ConnectionManager.js');
      
      try {
        const result = await connectionManager.executeQuery(
          tenantId,
          `SELECT id, name, settings, is_active, subscription_tier, 
                  created_at, updated_at, limits
           FROM tenants 
           WHERE id = $1 AND is_active = true`,
          [tenantId],
          { type: 'read' }
        );

        if (result.rows.length === 0) {
          return res.status(404).json({
            error: 'Not Found',
            message: 'Tenant not found or inactive'
          });
        }

        tenantInfo = result.rows[0];

        // Cache tenant info for 1 hour
        await cacheManager.set(tenantId, 'tenant_info', tenantInfo, 'tenant_data');
      } catch (dbError) {
        console.error('Tenant validation database error:', dbError);
        return res.status(500).json({
          error: 'Internal Server Error',
          message: 'Unable to validate tenant'
        });
      }
    }

    // Check tenant status
    if (!tenantInfo.is_active) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Tenant account is inactive'
      });
    }

    // Check subscription limits
    if (tenantInfo.limits) {
      const limits = tenantInfo.limits;
      const usage = await getTenantUsage(tenantId);

      // Check API rate limits
      if (limits.api_calls_per_hour && usage.apiCallsThisHour >= limits.api_calls_per_hour) {
        return res.status(429).json({
          error: 'Rate Limit Exceeded',
          message: 'Hourly API call limit exceeded',
          limit: limits.api_calls_per_hour,
          usage: usage.apiCallsThisHour,
          resetTime: usage.hourlyResetTime
        });
      }

      // Check storage limits
      if (limits.storage_gb && usage.storageUsageGb >= limits.storage_gb) {
        return res.status(413).json({
          error: 'Storage Limit Exceeded',
          message: 'Storage quota exceeded',
          limit: limits.storage_gb,
          usage: usage.storageUsageGb
        });
      }

      // Check user limits
      if (limits.max_users && usage.activeUsers >= limits.max_users) {
        return res.status(403).json({
          error: 'User Limit Exceeded',
          message: 'Maximum user count reached',
          limit: limits.max_users,
          usage: usage.activeUsers
        });
      }
    }

    // Attach tenant info to request
    req.tenant = {
      id: tenantInfo.id,
      name: tenantInfo.name,
      settings: tenantInfo.settings || {},
      subscriptionTier: tenantInfo.subscription_tier,
      limits: tenantInfo.limits || {},
      createdAt: tenantInfo.created_at,
      updatedAt: tenantInfo.updated_at
    };

    // Log tenant usage for analytics
    logTenantUsage(tenantId, req.method, req.path);

    next();
  } catch (error) {
    console.error('Tenant middleware error:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Tenant validation failed'
    });
  }
};

async function getTenantUsage(tenantId) {
  try {
    // Check cache first
    let usage = await cacheManager.get(tenantId, 'usage_stats', 'analytics_data');

    if (!usage) {
      const { connectionManager } = await import('../../src/infrastructure/database/ConnectionManager.js');
      
      const now = new Date();
      const hourStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours());
      const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      // Get usage statistics
      const usageQuery = `
        SELECT 
          COUNT(CASE WHEN created_at >= $2 THEN 1 END) as api_calls_this_hour,
          COUNT(CASE WHEN created_at >= $3 THEN 1 END) as api_calls_today,
          COALESCE(SUM(storage_used_bytes), 0) / (1024*1024*1024) as storage_usage_gb,
          COUNT(DISTINCT user_id) as active_users
        FROM (
          SELECT created_at, 0 as storage_used_bytes, user_id 
          FROM analytics_events 
          WHERE tenant_id = $1 AND event_type = 'api_call'
          UNION ALL
          SELECT created_at, file_size_bytes as storage_used_bytes, user_id 
          FROM file_uploads 
          WHERE tenant_id = $1
          UNION ALL
          SELECT created_at, 0 as storage_used_bytes, id as user_id 
          FROM users 
          WHERE tenant_id = $1 AND is_active = true
        ) combined_stats
      `;

      const result = await connectionManager.executeQuery(
        tenantId,
        usageQuery,
        [tenantId, hourStart, dayStart],
        { type: 'read' }
      );

      usage = {
        apiCallsThisHour: parseInt(result.rows[0].api_calls_this_hour) || 0,
        apiCallsToday: parseInt(result.rows[0].api_calls_today) || 0,
        storageUsageGb: parseFloat(result.rows[0].storage_usage_gb) || 0,
        activeUsers: parseInt(result.rows[0].active_users) || 0,
        hourlyResetTime: new Date(hourStart.getTime() + 60 * 60 * 1000).toISOString()
      };

      // Cache usage stats for 5 minutes
      await cacheManager.set(tenantId, 'usage_stats', usage, 'analytics_data');
    }

    return usage;
  } catch (error) {
    console.error('Get tenant usage error:', error);
    return {
      apiCallsThisHour: 0,
      apiCallsToday: 0,
      storageUsageGb: 0,
      activeUsers: 0,
      hourlyResetTime: new Date(Date.now() + 60 * 60 * 1000).toISOString()
    };
  }
}

async function logTenantUsage(tenantId, method, path) {
  try {
    // Async logging, don't wait for completion
    setTimeout(async () => {
      const { connectionManager } = await import('../../src/infrastructure/database/ConnectionManager.js');
      
      await connectionManager.executeQuery(
        tenantId,
        `INSERT INTO analytics_events (tenant_id, event_type, data, created_at)
         VALUES ($1, 'api_call', $2, NOW())`,
        [
          tenantId,
          {
            method,
            path,
            timestamp: new Date().toISOString(),
            user_agent: global.currentRequest?.headers?.['user-agent'] || 'unknown'
          }
        ],
        { type: 'write' }
      );
    }, 0);
  } catch (error) {
    console.error('Usage logging error:', error);
    // Don't fail the request for logging errors
  }
}

export const requireSubscriptionTier = (minTier) => {
  const tierLevels = {
    'free': 0,
    'basic': 1,
    'professional': 2,
    'enterprise': 3
  };

  return (req, res, next) => {
    if (!req.tenant) {
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Tenant information not available'
      });
    }

    const userTierLevel = tierLevels[req.tenant.subscriptionTier] || 0;
    const requiredTierLevel = tierLevels[minTier] || 0;

    if (userTierLevel < requiredTierLevel) {
      return res.status(402).json({
        error: 'Subscription Required',
        message: `This feature requires ${minTier} subscription or higher`,
        currentTier: req.tenant.subscriptionTier,
        requiredTier: minTier
      });
    }

    next();
  };
};