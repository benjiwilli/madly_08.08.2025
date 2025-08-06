import Redis from 'ioredis';
import { LRUCache } from 'lru-cache';

class TenantAwareCacheManager {
  constructor() {
    this.l1Cache = new LRUCache({
      max: 1000,
      ttl: 1000 * 60 * 5, // 5 minutes
      allowStale: false,
      updateAgeOnGet: false,
      updateAgeOnHas: false
    });

    this.l2Cache = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD,
      db: 0,
      retryDelayOnFailover: 100,
      enableReadyCheck: false,
      maxRetriesPerRequest: 3,
      lazyConnect: true
    });

    this.l3Cache = null; // CDN edge cache (Cloudflare KV or similar)
    
    this.ttlConfig = {
      'deal_analysis': 3600,        // 1 hour
      'financial_modeling': 1800,   // 30 minutes
      'market_research': 7200,      // 2 hours
      'user_preferences': 86400,    // 24 hours
      'analytics_data': 600,        // 10 minutes
      'workflow_state': 300,        // 5 minutes
      'medispa_metrics': 1800,      // 30 minutes
      'ai_responses': 3600          // 1 hour
    };

    this.metrics = {
      l1Hits: 0,
      l2Hits: 0,
      l3Hits: 0,
      misses: 0,
      errors: 0
    };

    this.setupRedisEventHandlers();
  }

  setupRedisEventHandlers() {
    this.l2Cache.on('connect', () => {
      console.log('Redis L2 cache connected');
    });

    this.l2Cache.on('error', (err) => {
      console.error('Redis L2 cache error:', err);
      this.metrics.errors++;
    });

    this.l2Cache.on('close', () => {
      console.log('Redis L2 cache connection closed');
    });
  }

  generateCacheKey(tenantId, key, context = {}) {
    const contextHash = Object.keys(context).length > 0 
      ? require('crypto').createHash('md5').update(JSON.stringify(context)).digest('hex').substring(0, 8)
      : '';
    
    return `${tenantId}:${key}${contextHash ? ':' + contextHash : ''}`;
  }

  getTTL(cacheType) {
    return this.ttlConfig[cacheType] || 3600; // Default 1 hour
  }

  async get(tenantId, key, cacheType = 'default', context = {}) {
    const cacheKey = this.generateCacheKey(tenantId, key, context);
    
    try {
      // L1 Cache check (in-memory)
      if (this.l1Cache.has(cacheKey)) {
        this.metrics.l1Hits++;
        return this.l1Cache.get(cacheKey);
      }

      // L2 Cache check (Redis)
      const l2Value = await this.l2Cache.get(cacheKey);
      if (l2Value) {
        this.metrics.l2Hits++;
        const parsedValue = JSON.parse(l2Value);
        
        // Populate L1 cache
        this.l1Cache.set(cacheKey, parsedValue);
        
        return parsedValue;
      }

      // L3 Cache check (CDN/Edge) - placeholder for future implementation
      if (this.l3Cache) {
        const l3Value = await this.l3Cache.get(cacheKey);
        if (l3Value) {
          this.metrics.l3Hits++;
          
          // Populate L2 and L1 caches
          const ttl = this.getTTL(cacheType);
          await this.l2Cache.setex(cacheKey, ttl, JSON.stringify(l3Value));
          this.l1Cache.set(cacheKey, l3Value);
          
          return l3Value;
        }
      }

      this.metrics.misses++;
      return null;
    } catch (error) {
      console.error('Cache get error:', error);
      this.metrics.errors++;
      return null;
    }
  }

  async set(tenantId, key, value, cacheType = 'default', context = {}) {
    const cacheKey = this.generateCacheKey(tenantId, key, context);
    const ttl = this.getTTL(cacheType);

    try {
      // Set in L1 cache
      this.l1Cache.set(cacheKey, value);

      // Set in L2 cache (Redis)
      await this.l2Cache.setex(cacheKey, ttl, JSON.stringify(value));

      // Set in L3 cache (CDN/Edge) - placeholder
      if (this.l3Cache) {
        await this.l3Cache.put(cacheKey, JSON.stringify(value), { expirationTtl: ttl });
      }

      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      this.metrics.errors++;
      return false;
    }
  }

  async delete(tenantId, key, context = {}) {
    const cacheKey = this.generateCacheKey(tenantId, key, context);

    try {
      // Delete from all cache levels
      this.l1Cache.delete(cacheKey);
      await this.l2Cache.del(cacheKey);
      
      if (this.l3Cache) {
        await this.l3Cache.delete(cacheKey);
      }

      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      this.metrics.errors++;
      return false;
    }
  }

  async invalidatePattern(tenantId, pattern) {
    try {
      const searchPattern = `${tenantId}:${pattern}*`;
      
      // Clear L1 cache entries matching pattern
      for (const key of this.l1Cache.keys()) {
        if (key.startsWith(`${tenantId}:${pattern}`)) {
          this.l1Cache.delete(key);
        }
      }

      // Clear L2 cache entries matching pattern
      const keys = await this.l2Cache.keys(searchPattern);
      if (keys.length > 0) {
        await this.l2Cache.del(...keys);
      }

      return true;
    } catch (error) {
      console.error('Cache invalidation error:', error);
      this.metrics.errors++;
      return false;
    }
  }

  async warmup(tenantId, dataLoader) {
    const warmupData = await dataLoader(tenantId);
    
    const promises = Object.entries(warmupData).map(([key, { value, type }]) => 
      this.set(tenantId, key, value, type)
    );

    await Promise.all(promises);
  }

  getMetrics() {
    const totalRequests = this.metrics.l1Hits + this.metrics.l2Hits + this.metrics.l3Hits + this.metrics.misses;
    
    return {
      ...this.metrics,
      totalRequests,
      hitRate: totalRequests > 0 ? ((this.metrics.l1Hits + this.metrics.l2Hits + this.metrics.l3Hits) / totalRequests) * 100 : 0,
      l1Size: this.l1Cache.size,
      l2Connected: this.l2Cache.status === 'ready'
    };
  }

  async healthCheck() {
    try {
      // Test L1 cache
      const testKey = 'health:test';
      this.l1Cache.set(testKey, 'test');
      const l1Test = this.l1Cache.get(testKey);
      this.l1Cache.delete(testKey);

      // Test L2 cache (Redis)
      await this.l2Cache.set('health:test', 'test', 'EX', 5);
      const l2Test = await this.l2Cache.get('health:test');
      await this.l2Cache.del('health:test');

      return {
        l1Cache: l1Test === 'test' ? 'healthy' : 'unhealthy',
        l2Cache: l2Test === 'test' ? 'healthy' : 'unhealthy',
        l3Cache: this.l3Cache ? 'configured' : 'not_configured',
        metrics: this.getMetrics()
      };
    } catch (error) {
      return {
        l1Cache: 'error',
        l2Cache: 'error',
        l3Cache: 'error',
        error: error.message
      };
    }
  }

  async disconnect() {
    try {
      this.l1Cache.clear();
      await this.l2Cache.quit();
    } catch (error) {
      console.error('Cache disconnect error:', error);
    }
  }
}

// Specialized cache implementations
class AIResponseCache extends TenantAwareCacheManager {
  constructor() {
    super();
    this.ttlConfig = {
      ...this.ttlConfig,
      'deal_analysis': 3600,      // 1 hour
      'financial_modeling': 1800,  // 30 minutes
      'market_research': 7200,     // 2 hours
      'medispa_analysis': 3600,    // 1 hour
      'workflow_suggestions': 1800 // 30 minutes
    };
  }

  generateCacheKey(request, context) {
    const hash = require('crypto')
      .createHash('sha256')
      .update(JSON.stringify({ request, context }))
      .digest('hex');
    return `ai:${request.type}:${hash}`;
  }

  async getCachedResponse(tenantId, request, context = {}) {
    const cacheKey = this.generateCacheKey(request, context);
    return this.get(tenantId, cacheKey, request.type, context);
  }

  async setCachedResponse(tenantId, request, context, response) {
    const cacheKey = this.generateCacheKey(request, context);
    return this.set(tenantId, cacheKey, response, request.type, context);
  }
}

export const cacheManager = new TenantAwareCacheManager();
export const aiResponseCache = new AIResponseCache();
export default TenantAwareCacheManager;