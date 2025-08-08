/**
 * Multi-Tenant Database Service
 * Phase 7.1: Complete data isolation and tenant-aware operations
 * Implements row-level security and tenant segregation
 */

import { supabase } from '../utils/supabase.js';

class MultiTenantDatabase {
  constructor() {
    this.currentTenant = null;
    this.tenantContext = null;
    this.currentUserId = null;
  }

  /**
   * Set the current tenant context for all database operations
   * @param {string} tenantId - The tenant ID to set as context
   */
  setTenantContext(tenantId, userId = null) {
    this.currentTenant = tenantId;
    this.currentUserId = userId;
    this.tenantContext = {
      tenantId,
      userId: userId || undefined,
      timestamp: new Date().toISOString()
    };
    // Inform the Supabase mock about current tenant (for RLS in tests)
    if (typeof supabase.__setTenant === 'function') {
      try { supabase.__setTenant(tenantId); } catch (_) { /* noop */ }
    }
    // Allow chaining via Promise in tests that expect a thenable
    return Promise.resolve(this.tenantContext);
  }

  /**
   * Get the current tenant context
   * @returns {Object} Current tenant context
   */
  getTenantContext() {
    return this.tenantContext;
  }

  /**
   * Clear tenant context (for super admin operations)
   */
  clearTenantContext() {
    this.currentTenant = null;
    this.tenantContext = null;
  }

  /**
   * Execute a query with tenant isolation
   * @param {string} table - Table name
   * @param {Object} options - Query options
   * @returns {Promise} Query result
   */
  async query(table, opOrOptions = {}, dataArg = undefined, optionsArg = undefined) {
    // Support legacy overloaded signature: (table, operation, data, options)
    const options = typeof opOrOptions === 'string' 
      ? {
          operation: opOrOptions,
          data: dataArg,
          ...(optionsArg || {})
        }
      : (opOrOptions || {});

    if (!this.currentTenant && !options.allowSuperAdmin) {
      throw new Error('Tenant context required for database operations');
    }

    const base = supabase.from(table);

    // Execute query based on operation type
    switch (options.operation) {
      case 'select':
        {
          const columns = options.select || '*';
          const countType = options.count ? (typeof options.count === 'string' ? options.count : 'exact') : undefined;
          let query = base.select(columns, countType ? { count: countType, head: false } : undefined);

          // Apply tenant filter unless it's a super admin operation
          if (this.currentTenant && !options.ignoreTenantFilter) {
            query = query.eq('tenant_id', this.currentTenant);
          }

          // Apply additional filters
          if (options.filters) {
            Object.entries(options.filters).forEach(([column, value]) => {
              if (Array.isArray(value)) {
                query = query.in(column, value);
              } else {
                query = query.eq(column, value);
              }
            });
          }

          // Apply ordering
          if (options.orderBy) {
            const orderColumn = typeof options.orderBy === 'string' ? options.orderBy : options.orderBy.column;
            const ascending = typeof options.ascending === 'boolean' ? options.ascending : (options.orderBy.ascending !== false);
            query = query.order(orderColumn, { ascending });
          }

          // Apply limit
          if (options.limit) {
            query = query.limit(options.limit);
          }

          // Apply range
          if (options.range) {
            query = query.range(options.range.from, options.range.to);
          }

          const selectResult = await query;
        
          // Return consistent shape for count queries
          if (options.count) {
            return {
              data: selectResult.data || [],
              count: selectResult.count,
              error: selectResult.error
            };
          }
          return selectResult;
        }

      case 'insert':
        {
          const insertData = this.addTenantId(options.data);
          return await base.insert(insertData).select();
        }

      case 'update':
        // Create safer copy to prevent tenant_id updates
        const updateData = { ...options.data };
        delete updateData.tenant_id; // Prevent tenant_id updates
        delete updateData.id; // Prevent id updates
        return await base.update(updateData)
          .eq('tenant_id', this.currentTenant)
          .select();

      case 'delete':
        return await base
          .eq('tenant_id', this.currentTenant)
          .delete();

      case 'upsert':
        {
          const upsertData = this.addTenantId(options.data);
          return await base.upsert(upsertData).select();
        }

      default:
        return await base.select('*');
    }
  }

  /**
   * Batch insert helper used by performance tests
   * @param {string} table
   * @param {Array<object>} rows
   * @returns {Promise<{data: any[], error: any}>}
   */
  async batchInsert(table, rows) {
    const payload = this.addTenantId(rows);
    return await supabase.from(table).insert(payload).select();
  }

  /**
   * Add tenant_id to data objects
   * @param {Object|Array} data - Data to modify
   * @returns {Object|Array} Data with tenant_id added
   */
  addTenantId(data) {
    if (!this.currentTenant) {
      return data;
    }

    if (Array.isArray(data)) {
      return data.map(item => ({
        ...item,
        tenant_id: this.currentTenant
      }));
    }

    return {
      ...data,
      tenant_id: this.currentTenant
    };
  }

  /**
   * Create a new tenant with isolated schema
   * @param {Object} tenantData - Tenant configuration
   * @returns {Promise} Created tenant
   */
  async createTenant(tenantData) {
    const { data: tenant, error: tenantError } = await supabase
      .from('organizations')
      .insert({
        ...tenantData,
        created_at: new Date().toISOString(),
        status: 'active'
      })
      .select()
      .single();

    if (tenantError) {
      throw new Error(`Failed to create tenant: ${tenantError.message}`);
    }

    // Initialize tenant-specific settings
    await this.initializeTenantSettings(tenant.id);

    return tenant;
  }

  /**
   * Delete a tenant and all associated data
   * @param {string} tenantId - Tenant ID to delete
   * @returns {Promise} Deletion result
   */
  async deleteTenant(tenantId) {
    // This would be implemented with CASCADE operations
    // For now, we mark as deleted
    const { data, error } = await supabase
      .from('organizations')
      .update({ 
        status: 'deleted',
        deleted_at: new Date().toISOString()
      })
      .eq('id', tenantId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to delete tenant: ${error.message}`);
    }

    return data;
  }

  /**
   * Get tenant usage statistics
   * @param {string} tenantId - Tenant ID
   * @returns {Promise} Usage statistics
   */
  async getTenantUsage(tenantId) {
    const currentContext = this.currentTenant;
    this.setTenantContext(tenantId);

    try {
      // Get user count
      const { count: userCount } = await this.query('profiles', {
        operation: 'select',
        select: '*',
        count: 'exact'
      });

      // Get deal count
      const { count: dealCount } = await this.query('deals', {
        operation: 'select',
        select: '*',
        count: 'exact'
      });

      // Get storage usage (placeholder - would implement actual storage calculation)
      const storageUsed = await this.calculateStorageUsage(tenantId);

      // Get API usage (placeholder - would implement actual API tracking)
      const apiUsage = await this.getApiUsage(tenantId);

      return {
        users: userCount || 0,
        deals: dealCount || 0,
        storage: storageUsed,
        apiCalls: apiUsage,
        lastActivity: new Date().toISOString()
      };
    } finally {
      if (currentContext) {
        this.setTenantContext(currentContext);
      } else {
        this.clearTenantContext();
      }
    }
  }

  /**
   * Calculate storage usage for a tenant
   * @param {string} tenantId - Tenant ID
   * @returns {Promise<number>} Storage usage in MB
   */
  async calculateStorageUsage(tenantId) {
    // Placeholder implementation
    // In production, this would query actual file storage usage
    return Math.floor(Math.random() * 500);
  }

  /**
   * Get API usage for a tenant
   * @param {string} tenantId - Tenant ID
   * @returns {Promise<number>} API calls count
   */
  async getApiUsage(tenantId) {
    // Placeholder implementation
    // In production, this would query actual API usage logs
    return Math.floor(Math.random() * 5000);
  }

  /**
   * Validate tenant permissions for operation
   * @param {string} operation - Operation being performed
   * @param {Object} user - User performing operation
   * @returns {boolean} Permission granted
   */
  validateTenantPermission(operation, user) {
    if (!this.currentTenant) {
      return user?.role === 'super_admin';
    }

    // Check if user belongs to current tenant
    if (user?.tenant_id !== this.currentTenant) {
      return false;
    }

    // Additional permission checks based on operation
    const allowedOperations = {
      'read': ['viewer', 'analyst', 'manager', 'admin'],
      'write': ['analyst', 'manager', 'admin'],
      'delete': ['manager', 'admin'],
      'admin': ['admin']
    };

    return allowedOperations[operation]?.includes(user?.role) || false;
  }

  /**
   * Backup tenant data
   * @param {string} tenantId - Tenant ID
   * @returns {Promise} Backup result
   */
  async backupTenantData(tenantId) {
    // Implementation would export all tenant data
    // This is a placeholder for the backup functionality
    console.log(`Backing up data for tenant: ${tenantId}`);
    return { success: true, backupId: `backup_${tenantId}_${Date.now()}` };
  }

  /**
   * Restore tenant data from backup
   * @param {string} tenantId - Tenant ID
   * @param {string} backupId - Backup ID
   * @returns {Promise} Restore result
   */
  async restoreTenantData(tenantId, backupId) {
    // Implementation would restore all tenant data from backup
    // This is a placeholder for the restore functionality
    console.log(`Restoring data for tenant: ${tenantId} from backup: ${backupId}`);
    return { success: true, restoredAt: new Date().toISOString() };
  }

  // =============================================================================
  // WORKFLOW CONVENIENCE METHODS
  // =============================================================================

  /**
   * Get workflow definition by ID
   * @param {string} workflowId - Workflow definition ID
   * @returns {Promise} Workflow definition
   */
  async getWorkflowDefinition(workflowId) {
    const result = await this.query('workflow_definitions', {
      operation: 'select',
      filters: { id: workflowId }
    });
    
    if (result.error) {
      throw new Error(`Failed to get workflow definition: ${result.error.message}`);
    }
    
    return result.data?.[0] || null;
  }

  /**
   * List workflow definitions with optional filters
   * @param {Object} filters - Filter options
   * @returns {Promise} Workflow definitions list
   */
  async listWorkflowDefinitions(filters = {}) {
    const queryOptions = {
      operation: 'select',
      filters: { is_active: true, ...filters.where },
      orderBy: filters.orderBy || { column: 'created_at', ascending: false }
    };
    
    if (filters.limit) {
      queryOptions.limit = filters.limit;
    }
    
    const result = await this.query('workflow_definitions', queryOptions);
    
    if (result.error) {
      throw new Error(`Failed to list workflow definitions: ${result.error.message}`);
    }
    
    return result.data || [];
  }

  /**
   * Save new workflow definition
   * @param {Object} workflowData - Workflow definition data
   * @returns {Promise} Created workflow definition
   */
  async saveWorkflowDefinition(workflowData) {
    const result = await this.query('workflow_definitions', {
      operation: 'insert',
      data: {
        ...workflowData,
        is_active: true,
        version: 1,
        created_at: new Date().toISOString()
      }
    });
    
    if (result.error) {
      throw new Error(`Failed to save workflow definition: ${result.error.message}`);
    }
    
    return result.data?.[0];
  }

  /**
   * Update workflow definition
   * @param {string} workflowId - Workflow definition ID
   * @param {Object} updates - Update data
   * @returns {Promise} Updated workflow definition
   */
  async updateWorkflowDefinition(workflowId, updates) {
    const result = await this.query('workflow_definitions', {
      operation: 'update',
      filters: { id: workflowId },
      data: {
        ...updates,
        updated_at: new Date().toISOString()
      }
    });
    
    if (result.error) {
      throw new Error(`Failed to update workflow definition: ${result.error.message}`);
    }
    
    return result.data?.[0];
  }

  /**
   * Create workflow instance
   * @param {Object} instanceData - Workflow instance data
   * @returns {Promise} Created workflow instance
   */
  async createWorkflowInstance(instanceData) {
    const result = await this.query('workflow_instances', {
      operation: 'insert',
      data: {
        ...instanceData,
        status: 'pending',
        progress_percentage: 0,
        created_at: new Date().toISOString()
      }
    });
    
    if (result.error) {
      throw new Error(`Failed to create workflow instance: ${result.error.message}`);
    }
    
    return result.data?.[0];
  }

  /**
   * Update workflow instance
   * @param {string} instanceId - Workflow instance ID
   * @param {Object} updates - Update data
   * @returns {Promise} Updated workflow instance
   */
  async updateWorkflowInstance(instanceId, updates) {
    const result = await this.query('workflow_instances', {
      operation: 'update',
      filters: { id: instanceId },
      data: {
        ...updates,
        updated_at: new Date().toISOString()
      }
    });
    
    if (result.error) {
      throw new Error(`Failed to update workflow instance: ${result.error.message}`);
    }
    
    return result.data?.[0];
  }

  /**
   * Get workflow instances with optional filters
   * @param {Object} filters - Filter options
   * @returns {Promise} Workflow instances list
   */
  async getWorkflowInstances(filters = {}) {
    const queryOptions = {
      operation: 'select',
      select: `
        *,
        workflow_definitions(name, category, description),
        deals(name, target_company)
      `,
      filters: filters.where || {},
      orderBy: filters.orderBy || { column: 'created_at', ascending: false }
    };
    
    if (filters.limit) {
      queryOptions.limit = filters.limit;
    }
    
    const result = await this.query('workflow_instances', queryOptions);
    
    if (result.error) {
      throw new Error(`Failed to get workflow instances: ${result.error.message}`);
    }
    
    return result.data || [];
  }

  /**
   * Get execution logs for workflow instance
   * @param {string} instanceId - Workflow instance ID
   * @param {Object} options - Query options
   * @returns {Promise} Execution logs
   */
  async getExecutionLogs(instanceId, options = {}) {
    const queryOptions = {
      operation: 'select',
      filters: { workflow_instance_id: instanceId },
      orderBy: options.orderBy || { column: 'executed_at', ascending: true }
    };
    
    if (options.limit) {
      queryOptions.limit = options.limit;
    }
    
    const result = await this.query('workflow_executions', queryOptions);
    
    if (result.error) {
      throw new Error(`Failed to get execution logs: ${result.error.message}`);
    }
    
    return result.data || [];
  }

  /**
   * Log workflow execution step
   * @param {Object} executionData - Execution step data
   * @returns {Promise} Created execution log
   */
  async logWorkflowExecution(executionData) {
    const result = await this.query('workflow_executions', {
      operation: 'insert',
      data: {
        ...executionData,
        executed_at: new Date().toISOString()
      }
    });
    
    if (result.error) {
      throw new Error(`Failed to log workflow execution: ${result.error.message}`);
    }
    
    return result.data?.[0];
  }

  /**
   * Get workflow templates
   * @param {Object} filters - Filter options
   * @returns {Promise} Workflow templates list
   */
  async getWorkflowTemplates(filters = {}) {
    const queryOptions = {
      operation: 'select',
      filters: { 
        is_template: true, 
        is_active: true,
        ...filters.where 
      },
      orderBy: filters.orderBy || { column: 'name', ascending: true }
    };
    
    if (filters.category) {
      queryOptions.filters.category = filters.category;
    }
    
    const result = await this.query('workflow_definitions', queryOptions);
    
    if (result.error) {
      throw new Error(`Failed to get workflow templates: ${result.error.message}`);
    }
    
    return result.data || [];
  }

  /**
   * Basic audit logging for workflow operations
   * @param {Object} auditData - Audit log data
   * @returns {Promise} Created audit log
   */
  async logWorkflowAudit(auditData) {
    const result = await this.query('audit_logs', {
      operation: 'insert',
      data: {
        ...auditData,
        timestamp: new Date().toISOString()
      }
    });
    
    if (result.error) {
      console.error('Failed to log workflow audit:', result.error);
      // Don't throw error for audit logging to prevent breaking workflow
    }
    
    return result.data?.[0];
  }
}

// Create singleton instance
export const multiTenantDB = new MultiTenantDatabase();

/**
 * Get the active tenant ID from the current session
 * @returns {string|null} Current tenant ID
 */
export const getActiveTenantId = () => {
  return multiTenantDB.currentTenant || 'TENANT-DEFAULT';
};

export default MultiTenantDatabase;
