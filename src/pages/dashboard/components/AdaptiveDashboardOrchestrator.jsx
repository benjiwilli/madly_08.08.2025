import React, { useEffect, useMemo, useRef, useState } from "react";
import { useUserPrefs } from "../../../contexts/UserPrefsContext";
import { getRankedWidgets, getRankedQuickActions, recommendWidgets, persistLayout, trackEvent as trackSvcEvent } from "../../../utils/personalizationService";

/**
 * AdaptiveDashboardOrchestrator
 * Client-only orchestrator to:
 * - Rank dashboard widgets using events + simple heuristics
 * - Provide auto-arrangement (optional)
 * - Recommend widgets not in layout
 * - Rank quick actions
 *
 * Render-prop children receive:
 * { orderedWidgets, recommendations, quickActions, onRearrange, toggleAutoArrange, flags, explain }
 */
export default function AdaptiveDashboardOrchestrator({
  userId = "local-user",
  catalog = [],
  allQuickActions = [],
  usageStats = {},
  role = "analyst",
  children,
  topNRecommendations = 3,
}) {
  const { state, saveLayout, setFlag, trackEvent } = useUserPrefs();
  const [orderedWidgets, setOrderedWidgets] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [rankedActions, setRankedActions] = useState([]);
  const prevLayoutRef = useRef([]);
  const [busy, setBusy] = useState(false);

  const layoutIds = useMemo(() => (state.layout || []).filter(w => !w.hidden).map(w => w.id), [state.layout]);

  // Build initial layout if empty: take first 4 widgets as default
  useEffect(() => {
    if (!state.loaded) return;
    if ((state.layout || []).length === 0 && catalog.length > 0) {
      const initial = catalog.slice(0, Math.min(4, catalog.length)).map((w, i) => ({
        id: w.id,
        x: (i % 2) * 6,
        y: Math.floor(i / 2) * 4,
        w: 6,
        h: 4,
        hidden: false,
      }));
      saveLayout(initial);
    }
  }, [state.loaded, state.layout, catalog, saveLayout]);

  // Rank widgets and compute recommendations
  useEffect(() => {
    if (!state.loaded || !state.featureFlags.enablePersonalization) {
      // feature disabled: honor layout order by id sequence
      setOrderedWidgets(layoutIds);
      setRecommendations([]);
      return;
    }
    let cancelled = false;
    async function run() {
      setBusy(true);
      const ranked = await getRankedWidgets(userId, {
        catalog,
        events: state.events,
        role,
        userPrefs: state
      });
      if (cancelled) return;

      // Keep only those present in current layout
      const layoutSet = new Set(layoutIds);
      const rankedInLayout = ranked.filter(r => layoutSet.has(r.id)).map(r => r.id);

      // Fallback to layout order if no ranking produced
      const ordered = rankedInLayout.length > 0 ? rankedInLayout : layoutIds;
      setOrderedWidgets(ordered);

      // Recommendations outside current layout
      const recs = recommendWidgets({
        ranked,
        currentLayoutIds: layoutIds,
        topN: topNRecommendations,
      });
      setRecommendations(recs);
      setBusy(false);
    }
    run();

    return () => { cancelled = true; };
  }, [state.loaded, state.featureFlags.enablePersonalization, userId, catalog, state.events, role, layoutIds, topNRecommendations]);

  // Rank quick actions
  useEffect(() => {
    if (!state.loaded || !state.featureFlags.enablePersonalization) {
      setRankedActions(allQuickActions.map(a => ({ actionId: a.id || a.actionId, reason: "disabled", score: 0 })));
      return;
    }
    let cancelled = false;
    async function run() {
      const ranked = await getRankedQuickActions(userId, {
        actions: allQuickActions,
        usageStats,
        context: { role },
      });
      if (cancelled) return;
      setRankedActions(ranked);
    }
    run();
    return () => { cancelled = true; };
  }, [state.loaded, state.featureFlags.enablePersonalization, userId, allQuickActions, usageStats, role]);

  // Auto-arrange: reorder layout to match orderedWidgets sequence
  useEffect(() => {
    if (!state.loaded) return;
    if (!state.featureFlags.enableAutoArrange) return;
    if (!orderedWidgets || orderedWidgets.length === 0) return;

    const current = state.layout || [];
    const byId = new Map(current.map(w => [w.id, w]));
    // produce a minimal change arrangement: keep size, adjust y to sequence
    const arranged = orderedWidgets.map((id, idx) => {
      const w = byId.get(id) || { id, x: 0, y: 0, w: 6, h: 4, hidden: false };
      return { ...w, y: Math.floor(idx / 2) * 4, x: (idx % 2) * 6 };
    });
    // include any hidden or non-ordered widgets at the end
    const rest = current.filter(w => !orderedWidgets.includes(w.id));
    const nextLayout = [...arranged, ...rest];

    // avoid thrash if identical to previous layout
    const prev = prevLayoutRef.current || [];
    const same =
      prev.length === nextLayout.length &&
      prev.every((w, i) => {
        const n = nextLayout[i];
        return w.id === n.id && w.x === n.x && w.y === n.y && w.w === n.w && w.h === n.h && !!w.hidden === !!n.hidden;
      });
    if (!same) {
      persistLayout(userId, nextLayout, { saveLayout });
      prevLayoutRef.current = nextLayout;
      trackEvent("auto_arrange_applied", { count: arranged.length });
    }
  }, [state.loaded, state.featureFlags.enableAutoArrange, orderedWidgets, state.layout, saveLayout, userId, trackEvent]);

  function onRearrange(nextLayout) {
    // called by UI when user manually reorders/resizes
    persistLayout(userId, nextLayout, { saveLayout });
    prevLayoutRef.current = nextLayout;
    trackEvent("layout_rearranged", { count: nextLayout.length });
  }

  function toggleAutoArrange(val) {
    setFlag("enableAutoArrange", !!val);
    trackEvent("toggle_auto_arrange", { enabled: !!val });
  }

  function explain(widgetId) {
    // enhanced explainability: leverage latest ranked reasons if present
    const recent = (state.events || []).filter(e => e?.payload?.widgetId === widgetId);
    // try to find last ranking cache via personalizationService heuristic
    const reasons = [
      { label: "Recent interactions", value: recent.length },
      { label: "Role", value: role },
      { label: "Heuristic", value: "usage + recency + role + diversity + pinned" },
    ];
    return { reasons };
  }

  function track(name, payload) {
    // forward to service + context buffer
    trackSvcEvent(userId, name, payload, { trackEvent });
  }

  const flags = state.featureFlags;

  // Expose a minimal "AI recommendations" shape expected by roadmap snippet
  // Consumers can call useAIRecommendations(userBehavior) equivalent via this adapter
  const userBehavior = useMemo(() => {
    // Aggregate lightweight analytics from in-memory events buffer
    const events = state.events || [];
    const byWidget = {};
    for (const e of events) {
      const wid = e?.payload?.widgetId;
      if (!wid) continue;
      const s = (byWidget[wid] = byWidget[wid] || { views: 0, clicks: 0, dwellMs: 0, lastTs: 0 });
      if (e.type === "widget_view") s.views += 1;
      if (e.type === "widget_interact" || e.type === "widget_click") s.clicks += 1;
      if (e.type === "widget_dwell") s.dwellMs += Number(e.payload?.ms || 0);
      s.lastTs = Math.max(s.lastTs, e.ts || 0);
    }
    return { byWidget, totalEvents: events.length, role };
  }, [state.events, role]);

  const aiRecommendations = useMemo(() => {
    // Map ranked lists to the structure used by the AdaptiveDashboard example
    const optimalLayout = orderedWidgets;
    const prioritizedWidgets = orderedWidgets.map((id, idx) => ({ id, rank: idx + 1 }));
    const personalizedShortcuts = rankedActions.slice(0, 5).map(a => ({ id: a.actionId, reason: a.reason }));

    return {
      optimalLayout,
      prioritizedWidgets,
      personalizedShortcuts,
      recommendedOutsideLayout: recommendations,
    };
  }, [orderedWidgets, rankedActions, recommendations]);

  return typeof children === "function"
    ? children({
        busy,
        orderedWidgets,
        recommendations,
        quickActions: rankedActions,
        onRearrange,
        toggleAutoArrange,
        flags,
        explain,
        track,
        // additional adapters for roadmap parity
        userBehavior,
        recommendationsAI: aiRecommendations,
      })
    : null;
}
