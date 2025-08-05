# Concrete Fix Recommendations with Code Examples

## Critical Fix 1: Resolve Undefined Module Dependencies

### Problem Location
`/src/ai/autonomousDealIntelligence.js:817-851`

### Current Code (Broken)
```javascript
// Lines 817-820 - Missing imports cause ReferenceError
const analyzers = {
  financial: new FinancialAnalyzer(config.financial), // ❌ Not imported
  market: new MarketAnalyzer(config.market),         // ❌ Not imported  
  operational: new OperationalAnalyzer(config.ops),  // ❌ Not imported
  legal: new LegalAnalyzer(config.legal)             // ❌ Not imported
};
```

### Fix Implementation
```javascript
// Add imports at top of file
import { FinancialAnalyzer } from './analyzers/FinancialAnalyzer.js';
import { MarketAnalyzer } from './analyzers/MarketAnalyzer.js';
import { OperationalAnalyzer } from './analyzers/OperationalAnalyzer.js';
import { LegalAnalyzer } from './analyzers/LegalAnalyzer.js';
import { AssumptionValidator } from './validators/AssumptionValidator.js';
import { MarketValidator } from './validators/MarketValidator.js';
import { FinancialValidator } from './validators/FinancialValidator.js';

// Create stub implementations if files don't exist
// File: /src/ai/analyzers/FinancialAnalyzer.js
export class FinancialAnalyzer {
  constructor(config = {}) {
    this.config = config;
  }
  
  async analyze(data) {
    // Placeholder implementation - replace with actual logic
    return {
      score: 0.5,
      metrics: {},
      recommendations: []
    };
  }
}

// Repeat for all missing classes with appropriate interfaces
```

### Test Strategy
```javascript
// Test file: /src/ai/__tests__/autonomousDealIntelligence.test.js
import { describe, it, expect } from '@jest/globals';
import { AutonomousDealIntelligence } from '../autonomousDealIntelligence.js';

describe('AutonomousDealIntelligence', () => {
  it('should instantiate analyzers without error', () => {
    const ai = new AutonomousDealIntelligence();
    expect(() => ai.initializeAnalyzers()).not.toThrow();
  });
});
```

## Critical Fix 2: Jest Configuration for import.meta

### Problem Location
`/src/utils/env.js:16`

### Current Code (Broken)
```javascript
// This fails in Jest environment
if (typeof import.meta !== 'undefined' && import.meta.env && typeof import.meta.env[key] !== 'undefined') {
  return import.meta.env[key];
}
```

### Fix Implementation

**Option A: Environment Detection**
```javascript
// /src/utils/env.js - Fixed version
export function getEnvVar(key, fallback = undefined) {
  // Prefer Node/Jest env
  if (typeof process !== 'undefined' && process.env && typeof process.env[key] !== 'undefined') {
    return process.env[key];
  }
  
  // Try to read from import.meta.env when available (Vite)
  // Use try-catch to handle Jest environment gracefully
  try {
    // Check if we're in a browser/Vite environment
    if (typeof window !== 'undefined' && typeof import !== 'undefined') {
      // Use dynamic import to avoid Jest parsing issues
      const importMeta = import.meta;
      if (importMeta && importMeta.env && typeof importMeta.env[key] !== 'undefined') {
        return importMeta.env[key];
      }
    }
  } catch (error) {
    // Silently ignore - we're likely in Jest/Node environment
  }
  
  return fallback;
}
```

**Option B: Jest Configuration Fix**
```javascript
// jest.config.js - Add transform for import.meta
module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx)$': ['babel-jest', {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        '@babel/preset-react'
      ],
      plugins: [
        // Transform import.meta for Jest
        ['babel-plugin-transform-import-meta', { 
          module: 'ES6',
          source: 'process'
        }]
      ]
    }]
  },
  transformIgnorePatterns: [
    'node_modules/(?!(some-esm-package)/)'
  ]
};
```

## Critical Fix 3: Remove Duplicate Method Definitions

### Problem Location
`/src/services/multiTenantDatabase.js:49-271`

### Current Code (Broken)
```javascript
// First query method (lines 49-134)
async query(table, options = {}) {
  // Implementation A
}

// Second query method (lines 191-271) - DUPLICATE!
async query(table, options = {}) {
  // Implementation B - overwrites first
}
```

### Fix Implementation
```javascript
// /src/services/multiTenantDatabase.js - Consolidated implementation
class MultiTenantDatabase {
  /**
   * Execute a query with tenant isolation
   * @param {string} table - Table name
   * @param {Object} options - Query options
   * @returns {Promise} Query result
   */
  async query(table, options = {}) {
    if (!this.currentTenant && !options.allowSuperAdmin) {
      throw new Error('Tenant context required for database operations');
    }

    let query = supabase.from(table);

    // Apply tenant filter unless it's a super admin operation
    if (this.currentTenant && !options.ignoreTenantFilter) {
      query = query.eq('tenant_id', this.currentTenant);
    }

    // Handle count option with proper passthrough
    if (options.count) {
      const countType = typeof options.count === 'string' ? options.count : 'exact';
      query = query.select('*', { count: countType, head: countType === 'exact' });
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

    // Apply ordering, limiting, etc. (consolidate all options)
    if (options.orderBy) {
      query = query.order(options.orderBy.column, { 
        ascending: options.orderBy.ascending !== false 
      });
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    if (options.range) {
      query = query.range(options.range.from, options.range.to);
    }

    // Execute query based on operation type
    switch (options.operation) {
      case 'select':
        if (options.select) {
          query = query.select(options.select);
        }
        const result = await query;
        
        // Return consistent shape for count queries
        if (options.count) {
          return {
            data: result.data || [],
            count: result.count,
            error: result.error
          };
        }
        return result;

      case 'insert':
        const insertData = this.addTenantId(options.data);
        return await query.insert(insertData).select();

      case 'update':
        // Create safer copy to prevent tenant_id updates
        const updateData = { ...options.data };
        delete updateData.tenant_id; // Prevent tenant_id updates
        delete updateData.id; // Prevent id updates
        return await query.update(updateData).select();

      case 'delete':
        return await query.delete();

      case 'upsert':
        const upsertData = this.addTenantId(options.data);
        return await query.upsert(upsertData).select();

      default:
        return await query;
    }
  }

  // Remove duplicate method entirely
}
```

## Critical Fix 4: Secure Tenant Context Validation

### Problem Location
`/src/services/multiTenantDatabase.js`, `/src/services/workflowExecutionEngine.js`

### Fix Implementation
```javascript
// /src/services/multiTenantDatabase.js - Enhanced security
class MultiTenantDatabase {
  constructor() {
    this.currentTenant = null;
    this.tenantContext = null;
    this.auditLogger = new AuditLogger();
  }

  /**
   * Set tenant context with validation and audit logging
   */
  setTenantContext(tenantId, userId = null) {
    // Validate tenant ID format
    if (!tenantId || typeof tenantId !== 'string' || tenantId.length < 1) {
      throw new Error('Invalid tenant ID provided');
    }

    // Log tenant context change
    this.auditLogger.log({
      type: 'tenant_context_change',
      previous_tenant: this.currentTenant,
      new_tenant: tenantId,
      user_id: userId,
      timestamp: new Date().toISOString()
    });

    this.currentTenant = tenantId;
    this.tenantContext = {
      tenantId,
      userId,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Validate tenant access with strict checks
   */
  validateTenantAccess(operation, user) {
    if (!this.currentTenant) {
      if (user?.role !== 'super_admin') {
        throw new Error('Tenant context required for database operations');
      }
      return true; // Super admin can operate without tenant context
    }

    // Strict tenant membership validation
    if (user?.tenant_id !== this.currentTenant) {
      this.auditLogger.log({
        type: 'unauthorized_tenant_access_attempt',
        attempted_tenant: this.currentTenant,
        user_tenant: user?.tenant_id,
        user_id: user?.id,
        operation,
        timestamp: new Date().toISOString()
      });
      throw new Error('User does not belong to current tenant context');
    }

    return true;
  }

  /**
   * Execute query with mandatory tenant validation
   */
  async query(table, options = {}) {
    // Always validate unless explicitly bypassed for super admin operations
    if (!options.bypassTenantValidation) {
      this.validateTenantAccess(options.operation || 'select', options.user);
    }

    // Rest of query implementation...
  }
}

// Simple audit logger
class AuditLogger {
  log(entry) {
    // In production, this would write to secure audit log
    console.log('[AUDIT]', entry);
    
    // Store in secure location
    this.persistAuditEntry(entry);
  }

  async persistAuditEntry(entry) {
    // Implementation would write to immutable audit store
    try {
      await fetch('/api/audit/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      });
    } catch (error) {
      // Audit logging failure is critical - don't silently ignore
      console.error('CRITICAL: Audit logging failed', error);
    }
  }
}
```

## High Priority Fix: Memory Leak Prevention

### Problem Location
`/src/services/marketDataService.js:1004-1035`

### Fix Implementation
```javascript
// /src/services/marketDataService.js - Fixed subscription management
class MarketDataService {
  constructor(config = {}) {
    this.config = config;
    this.cache = new Map();
    this.listeners = new Map();
    this.updateTimers = new Map();
    this.subscriptionCleanup = new WeakMap(); // Track cleanup functions
  }

  /**
   * Subscribe with automatic cleanup tracking
   */
  subscribe(dataType, callback) {
    if (!this.listeners.has(dataType)) {
      this.listeners.set(dataType, new Set());
    }
    
    const listeners = this.listeners.get(dataType);
    listeners.add(callback);

    // Start update timer if not already running
    if (!this.updateTimers.has(dataType)) {
      const timer = setInterval(() => {
        this.refreshData(dataType).catch(error => {
          console.error(`Failed to refresh ${dataType}:`, error);
        });
      }, this.config.updateInterval);
      
      this.updateTimers.set(dataType, timer);
    }

    // Return cleanup function that MUST be called
    const unsubscribeFunction = () => {
      this.unsubscribe(dataType, callback);
    };

    // Track cleanup function for debugging
    this.subscriptionCleanup.set(callback, {
      dataType,
      createdAt: new Date(),
      cleanup: unsubscribeFunction
    });

    return unsubscribeFunction;
  }

  /**
   * Enhanced unsubscribe with proper cleanup
   */
  unsubscribe(dataType, callback) {
    const listeners = this.listeners.get(dataType);
    if (!listeners) return;

    listeners.delete(callback);
    this.subscriptionCleanup.delete(callback);

    // Clean up timer when no listeners remain
    if (listeners.size === 0) {
      const timer = this.updateTimers.get(dataType);
      if (timer) {
        clearInterval(timer);
        this.updateTimers.delete(dataType);
      }
      this.listeners.delete(dataType);
    }
  }

  /**
   * Force cleanup all subscriptions (for testing/debugging)
   */
  cleanup() {
    // Clear all timers
    this.updateTimers.forEach(timer => clearInterval(timer));
    this.updateTimers.clear();
    
    // Clear listeners
    this.listeners.clear();
    
    // Clear cache
    this.cache.clear();
    
    console.log('MarketDataService cleanup completed');
  }

  /**
   * Debug method to detect potential memory leaks
   */
  getSubscriptionStats() {
    const stats = {
      activeDataTypes: this.listeners.size,
      totalListeners: 0,
      activeTimers: this.updateTimers.size,
      cacheSize: this.cache.size
    };

    this.listeners.forEach(listeners => {
      stats.totalListeners += listeners.size;
    });

    return stats;
  }
}

// React Hook for safe subscription management
export function useMarketData(symbol) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!symbol) return;

    setLoading(true);
    setError(null);

    // Subscribe with automatic cleanup
    const unsubscribe = marketDataService.subscribe(`market_${symbol}`, (newData) => {
      setData(newData);
      setLoading(false);
    });

    // Load initial data
    marketDataService.getMarketData(symbol)
      .then(initialData => {
        setData(initialData);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });

    // CRITICAL: Always cleanup subscription
    return () => {
      unsubscribe();
    };
  }, [symbol]);

  return { data, loading, error };
}
```

## High Priority Fix: Race Condition Prevention

### Problem Location
`/src/components/ic/ApprovalWorkflow.jsx:77-94`

### Fix Implementation
```javascript
// /src/components/ic/ApprovalWorkflow.jsx - Fixed race conditions
import React, { useEffect, useState, useCallback, useRef } from 'react';

export default function ApprovalWorkflow({ memoId, /* other props */ }) {
  const [wf, setWf] = useState(() => approvalData || null);
  const [loading, setLoading] = useState(true);
  
  // Prevent race conditions with ref-based locking
  const operationInProgress = useRef(false);
  const latestWfRef = useRef(wf);
  
  // Keep ref in sync with state
  useEffect(() => {
    latestWfRef.current = wf;
  }, [wf]);

  /**
   * Thread-safe decision setting with optimistic locking
   */
  const setDecision = useCallback(async (approverId, decision, comment = '') => {
    if (readonly || operationInProgress.current) {
      console.warn('Operation already in progress, ignoring request');
      return;
    }

    try {
      operationInProgress.current = true;
      
      // Use latest state from ref to avoid stale closures
      const currentWf = latestWfRef.current;
      
      // Check if approver already made decision
      const existingApprover = currentWf.approvers.find(a => a.id === approverId);
      if (existingApprover?.decision) {
        console.warn('Approver already made decision, ignoring duplicate request');
        return;
      }

      const updated = {
        ...currentWf,
        approvers: currentWf.approvers.map(a => a.id === approverId ? {
          ...a, 
          decision, 
          comment, 
          decided_at: new Date().toISOString()
        } : a),
        history: [...currentWf.history, { 
          at: new Date().toISOString(), 
          action: decision, 
          by: approverId 
        }],
      };

      const status = computeStatus(updated);
      const finalized = { ...updated, ...status };
      
      // Optimistic update
      setWf(finalized);
      
      // Persist to storage
      const saveResult = await WorkflowService.save(memoId, finalized);
      
      if (!saveResult.success) {
        // Rollback on save failure
        setWf(currentWf);
        throw new Error('Failed to save workflow state');
      }

      // Update ref with new state
      latestWfRef.current = finalized;
      
      // Notify parent components
      onApprovalUpdate?.(finalized);
      
      if (status.status === 'approved' || status.status === 'rejected') {
        onWorkflowComplete?.(finalized);
      }

    } catch (error) {
      console.error('Failed to set decision:', error);
      // Could implement retry logic here
    } finally {
      operationInProgress.current = false;
    }
  }, [readonly, memoId, onApprovalUpdate, onWorkflowComplete]);

  // Debounced version for UI responsiveness
  const debouncedSetDecision = useCallback(
    debounce(setDecision, 300),
    [setDecision]
  );

  // ... rest of component
}

// Utility function for debouncing
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
```

## Testing Strategy for All Fixes

### Unit Tests
```javascript
// /src/__tests__/stability.test.js
describe('Stability Fixes', () => {
  describe('Memory Leak Prevention', () => {
    it('should cleanup subscriptions properly', () => {
      const service = new MarketDataService();
      const callback = jest.fn();
      
      const unsubscribe = service.subscribe('test', callback);
      expect(service.getSubscriptionStats().totalListeners).toBe(1);
      
      unsubscribe();
      expect(service.getSubscriptionStats().totalListeners).toBe(0);
    });
  });

  describe('Race Condition Prevention', () => {
    it('should handle concurrent decisions gracefully', async () => {
      const component = render(<ApprovalWorkflow {...props} />);
      
      // Simulate rapid clicking
      const approveButton = screen.getByText('Approve');
      fireEvent.click(approveButton);
      fireEvent.click(approveButton);
      fireEvent.click(approveButton);
      
      // Should only process one decision
      await waitFor(() => {
        expect(mockSave).toHaveBeenCalledTimes(1);
      });
    });
  });
});
```

### Integration Tests
```javascript
// /src/__tests__/integration/tenant-isolation.test.js
describe('Tenant Isolation', () => {
  it('should prevent cross-tenant data access', async () => {
    const db = new MultiTenantDatabase();
    
    db.setTenantContext('tenant-1');
    await db.query('deals', { operation: 'insert', data: { name: 'Deal 1' } });
    
    db.setTenantContext('tenant-2');
    const results = await db.query('deals', { operation: 'select' });
    
    // Should not see tenant-1's deal
    expect(results.data).toHaveLength(0);
  });
});
```

These fixes address the most critical stability issues and provide a solid foundation for a stable, secure financial platform. Each fix includes proper error handling, testing strategies, and follows React and JavaScript best practices.