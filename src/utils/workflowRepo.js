/**
 * Client-first workflow repository with localStorage.
 * Interface can be swapped with server API later without changing consumers.
 */

const USE_MOCKS = typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_USE_MOCKS === "1";

const STORAGE_KEY = "cppdl.workflows.v1";

function safeLoad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Mock in-memory store populated from demoData on first access when USE_MOCKS=1
let __mockCache = null;
function ensureMockData() {
  if (!USE_MOCKS) return null;
  if (__mockCache) return __mockCache;
  try {
    // Lazy import to avoid bundling if not needed
    const { demoWorkflows } = require("./demoData/workflows.js");
    __mockCache = demoWorkflows.map((w) => ({
      ...w,
      metadata: { ...(w.metadata || {}), createdAt: w.metadata?.createdAt || Date.now(), updatedAt: w.metadata?.updatedAt || Date.now() },
    }));
  } catch {
    __mockCache = [];
  }
  return __mockCache;
}

function safeSave(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items || []));
  } catch {}
}

export function listWorkflows() {
  if (USE_MOCKS) {
    const items = ensureMockData() || [];
    return items.map((w) => ({ id: w.id, name: w.name, version: w.version }));
  }
  const items = safeLoad();
  // return lightweight summaries
  return items.map((w) => ({ id: w.id, name: w.name, version: w.version }));
}

export function getWorkflow(id) {
  if (!id) return null;
  if (USE_MOCKS) {
    const items = ensureMockData() || [];
    return items.find((w) => w.id === id) || null;
  }
  const items = safeLoad();
  return items.find((w) => w.id === id) || null;
}

export function saveWorkflow(workflow) {
  const now = Date.now();
  const toSave = { ...workflow, metadata: { ...(workflow.metadata || {}), updatedAt: now } };

  if (USE_MOCKS) {
    const items = ensureMockData() || [];
    const idx = items.findIndex((w) => w.id === toSave.id);
    if (idx >= 0) {
      items[idx] = { ...items[idx], ...toSave };
    } else {
      items.push({ ...toSave, metadata: { ...(toSave.metadata || {}), createdAt: toSave.metadata?.createdAt || now } });
    }
    __mockCache = items;
    return toSave.id;
  }

  const items = safeLoad();
  const idx = items.findIndex((w) => w.id === toSave.id);
  if (idx >= 0) {
    items[idx] = toSave;
  } else {
    items.push({ ...toSave, metadata: { ...(toSave.metadata || {}), createdAt: toSave.metadata?.createdAt || now } });
  }
  safeSave(items);
  return toSave.id;
}

export function deleteWorkflow(id) {
  if (USE_MOCKS) {
    const items = (ensureMockData() || []).filter((w) => w.id !== id);
    __mockCache = items;
    return true;
  }
  const items = safeLoad().filter((w) => w.id !== id);
  safeSave(items);
  return true;
}

export function listTemplatesProxy(templatesFn) {
  try {
    return (templatesFn?.() || []).map((t) => ({ name: t.name }));
  } catch {
    return [];
  }
}

// Extra helpers for designer UX in mock mode
export function validateWorkflow(workflow) {
  // Minimal client-side validation suitable for mock mode
  const errors = [];
  if (!workflow?.name) errors.push("Name is required");
  if (!Array.isArray(workflow?.nodes) || workflow.nodes.length === 0) errors.push("At least one node is required");
  if (!Array.isArray(workflow?.edges)) errors.push("Edges must be an array");
  return { valid: errors.length === 0, errors };
}

export function simulateExecution(workflow, inputs = {}) {
  // Lightweight simulation for demos: returns a trivial trace
  const trace = [];
  if (!workflow) return { trace, result: "no_workflow" };
  const start = workflow.nodes?.find((n) => n.type === "start") || workflow.nodes?.[0];
  if (start) trace.push({ nodeId: start.id, status: "entered" });
  // advance to first outgoing edge target if present
  const firstEdge = workflow.edges?.find((e) => e.source === start?.id);
  const nextNode = workflow.nodes?.find((n) => n.id === firstEdge?.target);
  if (nextNode) trace.push({ nodeId: nextNode.id, status: "entered" });
  return { trace, result: "simulated", inputs };
}
