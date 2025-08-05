import React, { createContext, useContext, useMemo, useEffect, useState, useCallback } from "react";
import { getActiveTenantId } from "../services/multiTenantDatabase";

/**
 * EntityContext
 * Canonical platform spine for the active working context.
 * Defaults (Phase 1): entityType=deal, stage=diligence, entityId=DEAL-001, tenantId from multiTenantDatabase session.
 *
 * Shape (extensible):
 * {
 *   tenantId: string | null,
 *   entityType: 'deal' | 'portfolio' | 'market',
 *   entityId: string | null,
 *   stage: string, // e.g., 'intake' | 'diligence' | 'investment' | 'ops' | 'exit'
 *   owner: string | null,
 *   riskScore: number | null, // 0-100
 *   confidence: number | null, // 0-1
 *   nextActions: Array<{ id: string, label: string, owner?: string, due?: string }>,
 *   // methods
 *   setContext: (partial: Partial<EntityContextState>) => void,
 *   resetContext: () => void
 * }
 */

const EntityContext = createContext(null);

const DEFAULTS = {
  entityType: "deal",
  entityId: "DEAL-001",
  stage: "diligence",
  owner: null,
  riskScore: null,
  confidence: null,
  nextActions: []
};

export function EntityProvider({ children }) {
  const [tenantId, setTenantId] = useState(null);
  const [state, setState] = useState({
    tenantId: null,
    ...DEFAULTS
  });

  // Phase 1: derive tenantId from multiTenantDatabase session (sync or async safe-call)
  useEffect(() => {
    let mounted = true;
    const resolveTenant = async () => {
      try {
        const id = await safeGetActiveTenantId();
        if (mounted) {
          setTenantId(id || null);
        }
      } catch {
        if (mounted) setTenantId(null);
      }
    };
    resolveTenant();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setState((prev) => ({ ...prev, tenantId }));
  }, [tenantId]);

  const setContext = useCallback((partial) => {
    setState((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetContext = useCallback(() => {
    setState({ tenantId, ...DEFAULTS });
  }, [tenantId]);

  const value = useMemo(() => ({ ...state, setContext, resetContext }), [state, setContext, resetContext]);

  return <EntityContext.Provider value={value}>{children}</EntityContext.Provider>;
}

export function useEntity() {
  const ctx = useContext(EntityContext);
  if (!ctx) {
    throw new Error("useEntity must be used within an EntityProvider");
  }
  return ctx;
}

// Safe wrapper supports both sync and async implementations of getActiveTenantId
async function safeGetActiveTenantId() {
  try {
    const maybePromise = getActiveTenantId && getActiveTenantId();
    if (maybePromise && typeof maybePromise.then === "function") {
      return await maybePromise;
    }
    return maybePromise ?? null;
  } catch {
    return null;
  }
}

// Minimal instrumentation hook (Phase 1): emit context mount/update events
export function useEntityInstrumentation(source) {
  const { tenantId, entityType, entityId, stage } = useEntity();
  useEffect(() => {
    // Placeholder for real analytics emitter
    if (typeof window !== "undefined") {
      window.__platform_events__ = window.__platform_events__ || [];
      window.__platform_events__.push({
        type: "entity_context_seen",
        source: source || "unknown",
        at: Date.now(),
        tenantId,
        entityType,
        entityId,
        stage
      });
    }
  }, [tenantId, entityType, entityId, stage, source]);
}
