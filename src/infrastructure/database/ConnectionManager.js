import { Pool } from 'pg';
import { createClient } from '@supabase/supabase-js';

class TenantAwareConnectionManager {
  constructor() {
    this.pools = new Map();
    this.maxPoolsPerTenant = 3;
    this.defaultPoolConfig = {
      max: 20,
      min: 2,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      statement_timeout: 30000,
      query_timeout: 30000
    };
    
    this.supabaseClients = new Map();
    this.performanceMetrics = {
      connectionCount: 0,
      queryCount: 0,
      averageQueryTime: 0,
      errors: 0
    };
  }

  getPool(tenantId, type = 'read') {
    const key = `${tenantId}_${type}`;
    
    if (!this.pools.has(key)) {
      this.pools.set(key, this.createPool(tenantId, type));
    }
    
    return this.pools.get(key);
  }

  createPool(tenantId, type) {
    const isReadReplica = type === 'read';
    
    const poolConfig = {
      ...this.defaultPoolConfig,
      host: isReadReplica 
        ? process.env.DB_READ_REPLICA_HOST || process.env.DB_HOST
        : process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME,
      user: isReadReplica 
        ? process.env.DB_READ_USER || process.env.DB_USER
        : process.env.DB_USER,
      password: isReadReplica 
        ? process.env.DB_READ_PASSWORD || process.env.DB_PASSWORD
        : process.env.DB_PASSWORD,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    };

    const pool = new Pool(poolConfig);

    pool.on('connect', () => {
      this.performanceMetrics.connectionCount++;
    });

    pool.on('error', (err) => {
      console.error(`Database pool error for tenant ${tenantId}:`, err);
      this.performanceMetrics.errors++;
    });

    return pool;
  }

  getSupabaseClient(tenantId) {
    if (!this.supabaseClients.has(tenantId)) {
      const client = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
          auth: {
            persistSession: false
          },
          db: {
            schema: 'public'
          }
        }
      );
      
      this.supabaseClients.set(tenantId, client);
    }
    
    return this.supabaseClients.get(tenantId);
  }

  async executeQuery(tenantId, query, params = [], options = {}) {
    const { type = 'read', timeout = 30000 } = options;
    const pool = this.getPool(tenantId, type);
    
    const startTime = Date.now();
    
    try {
      const client = await pool.connect();
      
      try {
        if (timeout) {
          await client.query(`SET statement_timeout = ${timeout}`);
        }
        
        const result = await client.query(query, params);
        const executionTime = Date.now() - startTime;
        
        this.updateMetrics(executionTime);
        
        return result;
      } finally {
        client.release();
      }
    } catch (error) {
      this.performanceMetrics.errors++;
      console.error(`Query execution error for tenant ${tenantId}:`, error);
      throw error;
    }
  }

  updateMetrics(executionTime) {
    this.performanceMetrics.queryCount++;
    this.performanceMetrics.averageQueryTime = 
      (this.performanceMetrics.averageQueryTime * (this.performanceMetrics.queryCount - 1) + executionTime) / 
      this.performanceMetrics.queryCount;
  }

  async healthCheck() {
    const checks = [];
    
    for (const [key, pool] of this.pools) {
      try {
        const client = await pool.connect();
        await client.query('SELECT 1');
        client.release();
        
        checks.push({
          pool: key,
          status: 'healthy',
          totalCount: pool.totalCount,
          idleCount: pool.idleCount,
          waitingCount: pool.waitingCount
        });
      } catch (error) {
        checks.push({
          pool: key,
          status: 'unhealthy',
          error: error.message
        });
      }
    }
    
    return {
      pools: checks,
      metrics: this.performanceMetrics
    };
  }

  async closeAll() {
    const promises = [];
    
    for (const [key, pool] of this.pools) {
      promises.push(pool.end());
    }
    
    await Promise.all(promises);
    this.pools.clear();
    this.supabaseClients.clear();
  }

  getMetrics() {
    return {
      ...this.performanceMetrics,
      activePools: this.pools.size,
      activeSupabaseClients: this.supabaseClients.size
    };
  }
}

export const connectionManager = new TenantAwareConnectionManager();
export default TenantAwareConnectionManager;