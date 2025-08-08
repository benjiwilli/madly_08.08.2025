import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";

const DEFAULT_FLAGS = {
  enablePersonalization: true,
  enableDealInsights: true,
  enableAutoArrange: false,
  // Phase 4.2 flags (default false; client-first progressive rollout)
  enableWorkflowDesigner: false,
  enableSmartTasks: false,
  // Advanced Analytics & Intelligence flags
  enableAdvancedAnalytics: true,
  enableRealTimeInsights: true,
  enablePatternDetection: true,
  enableSmartRecommendations: true,
  enableConfidenceScoring: true,
  enablePredictiveAnalytics: false, // More advanced feature, default off
  enableEnsembleScoring: false,     // ML ensemble methods, default off
  enableFeatureImportance: false,   // ML feature analysis, default off
  enableExperimentFramework: false, // A/B testing, default off
  // Visualization flags
  enableInteractiveDashboard: true,
  enablePatternVisualization: true,
  enableRealTimeCharts: true,
  // Integration flags
  enableAnalyticsIntegration: true,
  enableRecommendationEngine: true,
  enableFeedbackSystem: true,
};

const STORAGE_KEYS = {
  prefs: "cppdl.user.prefs.v1",
  events: "cppdl.user.events.v1",
};

const initialState = {
  loaded: false,
  layout: [], // [{id, x, y, w, h, hidden}]
  quickActions: [], // [{id, pinned, frequency}]
  ui: {
    density: (typeof window !== 'undefined' && localStorage.getItem('ui_density')) || 'comfortable', // 'comfortable' | 'compact'
  },
  featureFlags: {
    ...DEFAULT_FLAGS,
    // env overrides if present
    enablePersonalization:
      (import.meta?.env?.VITE_ENABLE_PERSONALIZATION ?? "true") === "true",
    enableDealInsights:
      (import.meta?.env?.VITE_ENABLE_DEAL_INSIGHTS ?? "true") === "true",
    enableAutoArrange:
      (import.meta?.env?.VITE_ENABLE_AUTO_ARRANGE ?? "false") === "true",
    enableWorkflowDesigner:
      (import.meta?.env?.VITE_ENABLE_WORKFLOW_DESIGNER ?? "false") === "true",
    enableSmartTasks:
      (import.meta?.env?.VITE_ENABLE_SMART_TASKS ?? "false") === "true",
    // Advanced Analytics & Intelligence flags
    enableAdvancedAnalytics:
      (import.meta?.env?.VITE_ENABLE_ADVANCED_ANALYTICS ?? "true") === "true",
    enableRealTimeInsights:
      (import.meta?.env?.VITE_ENABLE_REALTIME_INSIGHTS ?? "true") === "true",
    enablePatternDetection:
      (import.meta?.env?.VITE_ENABLE_PATTERN_DETECTION ?? "true") === "true",
    enableSmartRecommendations:
      (import.meta?.env?.VITE_ENABLE_SMART_RECOMMENDATIONS ?? "true") === "true",
    enableConfidenceScoring:
      (import.meta?.env?.VITE_ENABLE_CONFIDENCE_SCORING ?? "true") === "true",
    enablePredictiveAnalytics:
      (import.meta?.env?.VITE_ENABLE_PREDICTIVE_ANALYTICS ?? "false") === "true",
    enableEnsembleScoring:
      (import.meta?.env?.VITE_ENABLE_ENSEMBLE_SCORING ?? "false") === "true",
    enableFeatureImportance:
      (import.meta?.env?.VITE_ENABLE_FEATURE_IMPORTANCE ?? "false") === "true",
    enableExperimentFramework:
      (import.meta?.env?.VITE_ENABLE_EXPERIMENT_FRAMEWORK ?? "false") === "true",
    // Visualization flags
    enableInteractiveDashboard:
      (import.meta?.env?.VITE_ENABLE_INTERACTIVE_DASHBOARD ?? "true") === "true",
    enablePatternVisualization:
      (import.meta?.env?.VITE_ENABLE_PATTERN_VISUALIZATION ?? "true") === "true",
    enableRealTimeCharts:
      (import.meta?.env?.VITE_ENABLE_REALTIME_CHARTS ?? "true") === "true",
    // Integration flags
    enableAnalyticsIntegration:
      (import.meta?.env?.VITE_ENABLE_ANALYTICS_INTEGRATION ?? "true") === "true",
    enableRecommendationEngine:
      (import.meta?.env?.VITE_ENABLE_RECOMMENDATION_ENGINE ?? "true") === "true",
    enableFeedbackSystem:
      (import.meta?.env?.VITE_ENABLE_FEEDBACK_SYSTEM ?? "true") === "true",
  },
  // lightweight client-only event buffer for heuristics
  events: [], // [{ts, type, payload}]
};

const ACTIONS = {
  LOAD: "LOAD",
  SAVE_LAYOUT: "SAVE_LAYOUT",
  SAVE_QUICK_ACTIONS: "SAVE_QUICK_ACTIONS",
  SET_FLAG: "SET_FLAG",
  TRACK_EVENT: "TRACK_EVENT",
  RESET: "RESET",
};

function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.LOAD: {
      const next = { ...state, ...action.payload, loaded: true };
      return next;
    }
    case 'SET_DENSITY': {
      const density = action.payload === 'compact' ? 'compact' : 'comfortable';
      const next = { ...state, ui: { ...state.ui, density } };
      persist(next);
      try { if (typeof document !== 'undefined') { document.documentElement.setAttribute('data-density', density); localStorage.setItem('ui_density', density); } } catch {}
      return next;
    }
    case ACTIONS.SAVE_LAYOUT: {
      const next = { ...state, layout: action.payload || [] };
      persist(next);
      return next;
    }
    case ACTIONS.SAVE_QUICK_ACTIONS: {
      const next = { ...state, quickActions: action.payload || [] };
      persist(next);
      return next;
    }
    case ACTIONS.SET_FLAG: {
      const featureFlags = { ...state.featureFlags, ...action.payload };
      const next = { ...state, featureFlags };
      persist(next);
      return next;
    }
    case ACTIONS.TRACK_EVENT: {
      const events = [...state.events, action.payload];
      // keep last 500 for heuristics
      if (events.length > 500) events.shift();
      const next = { ...state, events };
      // store events separately for size limits
      try {
        localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
      } catch {}
      return next;
    }
    case ACTIONS.RESET: {
      try {
        localStorage.removeItem(STORAGE_KEYS.prefs);
        localStorage.removeItem(STORAGE_KEYS.events);
      } catch {}
      return { ...initialState, loaded: true };
    }
    default:
      return state;
  }
}

function persist(state) {
  try {
    const toSave = {
      layout: state.layout,
      quickActions: state.quickActions,
      ui: state.ui,
      featureFlags: state.featureFlags,
    };
    localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(toSave));
  } catch {}
}

const UserPrefsContext = createContext(null);

export function UserPrefsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    // load persisted preferences
    let persisted = null;
    let events = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.prefs);
      if (raw) persisted = JSON.parse(raw);
    } catch {}
    try {
      const rawE = localStorage.getItem(STORAGE_KEYS.events);
      if (rawE) events = JSON.parse(rawE);
    } catch {}
    dispatch({
      type: ACTIONS.LOAD,
      payload: {
        layout: persisted?.layout || [],
        quickActions: persisted?.quickActions || [],
        ui: { density: (persisted?.ui?.density || localStorage.getItem('ui_density') || initialState.ui.density) },
        featureFlags: {
          ...initialState.featureFlags,
          ...(persisted?.featureFlags || {}),
        },
        events: Array.isArray(events) ? events.slice(-500) : [],
      },
    });
  }, []);

  // Reflect density on the root element for CSS-based switches
  useEffect(() => {
    try {
      const density = state.ui?.density || 'comfortable';
      document.documentElement.setAttribute('data-density', density);
      localStorage.setItem('ui_density', density);
    } catch {}
  }, [state.ui?.density]);

  // Allow other components (e.g., TopNav) to trigger quick density changes without direct context import
  useEffect(() => {
    const handler = (e) => {
      const d = e?.detail === 'compact' ? 'compact' : 'comfortable';
      dispatch({ type: 'SET_DENSITY', payload: d });
    };
    window.addEventListener('ui:set-density', handler);
    return () => window.removeEventListener('ui:set-density', handler);
  }, []);

  const loadPrefs = useCallback(() => {
    // idempotent; state already hydrated on mount
    return {
      layout: state.layout,
      quickActions: state.quickActions,
      featureFlags: state.featureFlags,
    };
  }, [state.layout, state.quickActions, state.featureFlags]);

  const saveLayout = useCallback((layout) => {
    dispatch({ type: ACTIONS.SAVE_LAYOUT, payload: layout });
  }, []);

  const saveQuickActions = useCallback((actions) => {
    dispatch({ type: ACTIONS.SAVE_QUICK_ACTIONS, payload: actions });
  }, []);

  const setFlag = useCallback((flagName, value) => {
    dispatch({ type: ACTIONS.SET_FLAG, payload: { [flagName]: value } });
  }, []);

  const setDensity = useCallback((density) => {
    dispatch({ type: 'SET_DENSITY', payload: density });
  }, []);

  const trackEvent = useCallback((type, payload = {}) => {
    dispatch({
      type: ACTIONS.TRACK_EVENT,
      payload: { ts: Date.now(), type, payload },
    });
  }, []);

  const resetPrefs = useCallback(() => {
    dispatch({ type: ACTIONS.RESET });
  }, []);

  const value = useMemo(
    () => ({
      state,
      loadPrefs,
      saveLayout,
      saveQuickActions,
      setFlag,
      setDensity,
      trackEvent,
      resetPrefs,
    }),
    [state, loadPrefs, saveLayout, saveQuickActions, setFlag, setDensity, trackEvent, resetPrefs]
  );

  return <UserPrefsContext.Provider value={value}>{children}</UserPrefsContext.Provider>;
}

export function useUserPrefs() {
  const ctx = useContext(UserPrefsContext);
  if (!ctx) {
    throw new Error("useUserPrefs must be used within UserPrefsProvider");
  }
  return ctx;
}
