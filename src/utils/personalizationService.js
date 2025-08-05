/**
 * Client-only personalization service wrapper.
 * Consumes UserPrefsContext signals to rank widgets and quick actions.
 * Uses heuristic functions from utils/ai-ml.js if available, with safe fallbacks.
 */
import * as AI from "./ai-ml";

const FALLBACK_REASON = "baseline heuristic";
const REASONS = {
  USAGE: "usage frequency",
  RECENCY: "recent activity",
  ROLE_MATCH: "role match",
  DIVERSITY: "category diversity boost",
  PINNED: "user pinned"
};

/**
 * Debounce helper for expensive computations.
 */
function debounce(fn, wait = 150) {
  let t = null;
  return (...args) => {
    clearTimeout(t);
    return new Promise((resolve) => {
      t = setTimeout(() => resolve(fn(...args)), wait);
    });
  };
}

/**
 * Simple in-memory cache keyed by string
 */
const cache = new Map();
function getCache(key) {
  const item = cache.get(key);
  if (!item) return null;
  const { expiry, value } = item;
  if (expiry && Date.now() > expiry) {
    cache.delete(key);
    return null;
  }
  return value;
}
function setCache(key, value, ttlMs = 30000) {
  cache.set(key, { value, expiry: ttlMs ? Date.now() + ttlMs : null });
}

function safeRankWidgets(input) {
  // If an advanced AI ranker is available, use it
  if (typeof AI?.rankDashboardWidgets === "function") {
    const { catalog = [], userPrefs = {}, usage = {} } = input || {};
    return AI.rankDashboardWidgets(catalog, userPrefs, usage);
  }
  // Multi-signal heuristic fallback:
  // score = usageFreq*10 + recencyWeight + roleAffinity + diversityBoost + pinnedBonus
  const { catalog = [], signals = {}, userRole, userPrefs = {} } = input || {};
  const events = signals.events || [];
  const now = Date.now();

  const freq = {};
  const lastTs = {};
  events.forEach((e) => {
    const wid = e?.payload?.widgetId;
    if (!wid) return;
    freq[wid] = (freq[wid] || 0) + 1;
    lastTs[wid] = Math.max(lastTs[wid] || 0, e.ts || 0);
  });

  // role affinity by tags
  const roleTagAffinity = {
    analyst: new Set(["kpi", "insights", "pipeline", "risk", "summary"]),
    manager: new Set(["kpi", "summary", "timeline"]),
    executive: new Set(["kpi", "summary"]),
  };
  const roleSet = roleTagAffinity[userRole] || roleTagAffinity.analyst;

  const pinnedIds = new Set((userPrefs.pinnedWidgets || []).map((w) => w.id || w));

  // diversity control
  const seenTags = new Set();
  const baseRanked = catalog.map((w, idx) => {
    const f = freq[w.id] || 0;
    const recencyMs = now - (lastTs[w.id] || 0);
    const recencyWeight = isFinite(recencyMs) && recencyMs > 0 ? Math.max(0, 8 - Math.log10(recencyMs + 1)) : 0;

    const hasRoleTag = (w.tags || []).some((t) => roleSet.has(t));
    const roleAffinity = hasRoleTag ? 5 : 0;

    const diversityBoost = (w.tags || []).some((t) => !seenTags.has(t)) ? 2 : 0;
    (w.tags || []).forEach((t) => seenTags.add(t));

    const pinnedBonus = pinnedIds.has(w.id) ? 20 : 0;

    const positionBias = (catalog.length - idx) * 0.5;

    const score = f * 10 + recencyWeight + roleAffinity + diversityBoost + pinnedBonus + positionBias;

    const reasons = [];
    if (f) reasons.push({ label: REASONS.USAGE, value: f });
    if (recencyWeight) reasons.push({ label: REASONS.RECENCY, value: recencyWeight.toFixed(2) });
    if (roleAffinity) reasons.push({ label: REASONS.ROLE_MATCH, value: hasRoleTag ? "yes" : "no" });
    if (diversityBoost) reasons.push({ label: REASONS.DIVERSITY, value: diversityBoost });
    if (pinnedBonus) reasons.push({ label: REASONS.PINNED, value: true });
    if (reasons.length === 0) reasons.push({ label: "fallback", value: FALLBACK_REASON });

    return { id: w.id, score, reason: FALLBACK_REASON, reasons };
  });

  return baseRanked.sort((a, b) => b.score - a.score);
}

function safeRankQuickActions(input) {
  if (typeof AI?.rankQuickActions === "function") {
    const { actions = [], userPrefs = {}, context = {} } = input || {};
    return AI.rankQuickActions(actions, userPrefs, context);
  }
  const { actions = [], usageStats = {} } = input || {};
  return actions.map((a, idx) => ({
    actionId: a.id || a.actionId,
    score: (usageStats[a.id] || usageStats[a.actionId] || 0) * 10 + (actions.length - idx),
    reason: FALLBACK_REASON,
  })).sort((a, b) => b.score - a.score);
}

export const getRankedWidgets = debounce(async (userId, { catalog, events, role, userPrefs } = {}) => {
  const key = `widgets:${userId}:${(catalog || []).length}:${(events || []).length}:${role || "na"}:${(userPrefs?.pinnedWidgets || []).length}`;
  const cached = getCache(key);
  if (cached) return cached;

  const result = safeRankWidgets({
    catalog,
    signals: { events },
    userRole: role,
    userPrefs,
  });
  setCache(key, result, 15000);
  return result;
}, 120);

export const getRankedQuickActions = debounce(async (userId, { actions, usageStats, context } = {}) => {
  const key = `qactions:${userId}:${(actions || []).length}:${Object.keys(usageStats || {}).length}`;
  const cached = getCache(key);
  if (cached) return cached;

  const result = safeRankQuickActions({
    actions,
    usageStats,
    context,
  });
  setCache(key, result, 15000);
  return result;
}, 120);

export function persistLayout(userId, layout, { saveLayout }) {
  // client-only persistence via context
  saveLayout(layout);
  return true;
}

export function trackEvent(userId, eventName, payload, { trackEvent }) {
  trackEvent(eventName, payload);
}

/**
 * Utility to produce recommended widgets not currently in layout
 */
export function recommendWidgets({ ranked, currentLayoutIds, topN = 3 }) {
  const set = new Set(currentLayoutIds || []);
  const recs = [];
  for (const r of ranked) {
    if (!set.has(r.id)) {
      recs.push(r);
    }
    if (recs.length >= topN) break;
  }
  // include reasons for transparency
  return recs.map(r => ({
    ...r,
    explanation: (r.reasons || []).map(rr => `${rr.label}:${rr.value}`).join(", ")
  }));
}
