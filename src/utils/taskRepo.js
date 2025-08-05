import { getEnvVar } from './env';
import { getDemoTasks } from './demoData/tasks.js';

const USE_MOCKS = getEnvVar('VITE_USE_MOCKS') === '1';

// src/utils/taskRepo.js
// LocalStorage-backed task repository with simple filtering/sorting and import/export.
// Schema is client-only and safe for feature-flagged rollout.

const STORAGE_KEY = "smart_tasks_store_v1";
const SCHEMA_VERSION = 1;

function nowIso() {
  return new Date().toISOString();
}

function safeParse(json, fallback) {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

let __mockTasks = null;

function initMockTasks() {
  if (!USE_MOCKS) return null;
  if (__mockTasks) return __mockTasks;
  try {
    __mockTasks = getDemoTasks();
  } catch {
    __mockTasks = [];
  }
  return __mockTasks;
}

function loadStore() {
  if (USE_MOCKS) {
    // Emulate a "store" shape for compatibility
    return { schemaVersion: SCHEMA_VERSION, tasks: initMockTasks() || [] };
  }
  const raw = localStorage.getItem(STORAGE_KEY);
  const data = safeParse(raw, null);
  if (!data || data.schemaVersion !== SCHEMA_VERSION || !Array.isArray(data.tasks)) {
    const initial = { schemaVersion: SCHEMA_VERSION, tasks: [] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  return data;
}

function saveStore(store) {
  if (USE_MOCKS) {
    __mockTasks = Array.isArray(store?.tasks) ? store.tasks.slice() : [];
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function genId() {
  // Deterministic-ish unique id for client use
  const rnd = Math.random().toString(36).slice(2, 8);
  return `task_${Date.now()}_${rnd}`;
}

function normalizeTask(input) {
  const t = { ...input };
  if (!t.id) t.id = genId();
  if (!t.status) t.status = "todo"; // todo | in_progress | done | blocked
  if (!t.title) t.title = "Untitled Task";
  if (!t.createdAt) t.createdAt = nowIso();
  t.updatedAt = nowIso();
  // Optional fields
  if (!t.priority) t.priority = "normal"; // low | normal | high | urgent
  if (!Array.isArray(t.tags)) t.tags = [];
  // Keep dueAt, assigneeId, estimateHours, linkedDealId, linkedWorkflowId if present
  return t;
}

export function listTasks(filters = {}) {
  const { status, assigneeId, search, sort = "updatedAt_desc", tag } = filters;
  const { tasks } = loadStore();
  let result = tasks.slice();

  if (status) {
    const statuses = Array.isArray(status) ? status : [status];
    result = result.filter((t) => statuses.includes(t.status));
  }

  if (assigneeId) {
    result = result.filter((t) => t.assigneeId === assigneeId);
  }

  if (tag) {
    result = result.filter((t) => Array.isArray(t.tags) && t.tags.includes(tag));
  }

  if (search) {
    const q = search.toLowerCase();
    result = result.filter((t) => {
      return (
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (Array.isArray(t.tags) && t.tags.some((x) => x.toLowerCase().includes(q)))
      );
    });
  }

  // Sorting
  const sorters = {
    updatedAt_desc: (a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""),
    updatedAt_asc: (a, b) => (a.updatedAt || "").localeCompare(b.updatedAt || ""),
    createdAt_desc: (a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""),
    createdAt_asc: (a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""),
    dueAt_asc: (a, b) => (a.dueAt || "").localeCompare(b.dueAt || ""),
    dueAt_desc: (a, b) => (b.dueAt || "").localeCompare(a.dueAt || ""),
    priority_desc: (a, b) => priorityRank(b.priority) - priorityRank(a.priority),
    priority_asc: (a, b) => priorityRank(a.priority) - priorityRank(b.priority),
  };

  const cmp = sorters[sort] || sorters.updatedAt_desc;
  result.sort(cmp);
  return result;
}

function priorityRank(p) {
  switch ((p || "normal").toLowerCase()) {
    case "urgent":
      return 3;
    case "high":
      return 2;
    case "normal":
      return 1;
    case "low":
      return 0;
    default:
      return 1;
  }
}

export function getTask(id) {
  if (!id) return null;
  const { tasks } = loadStore();
  return tasks.find((t) => t.id === id) || null;
}

export function saveTask(task) {
  const store = loadStore();
  const incoming = normalizeTask(task);
  const idx = store.tasks.findIndex((t) => t.id === incoming.id);
  if (idx >= 0) {
    // Preserve createdAt
    incoming.createdAt = store.tasks[idx].createdAt || incoming.createdAt;
    store.tasks[idx] = { ...store.tasks[idx], ...incoming, updatedAt: nowIso() };
  } else {
    store.tasks.push(incoming);
  }
  saveStore(store);
  return incoming;
}

export function deleteTask(id) {
  const store = loadStore();
  const before = store.tasks.length;
  store.tasks = store.tasks.filter((t) => t.id !== id);
  saveStore(store);
  return before !== store.tasks.length;
}

export function exportTasks() {
  const store = loadStore();
  return {
    schemaVersion: store.schemaVersion,
    exportedAt: nowIso(),
    tasks: store.tasks,
  };
}

export function importTasks(payload, { merge = true, overwrite = false } = {}) {
  // overwrite trumps merge
  const store = loadStore();
  const data = Array.isArray(payload?.tasks) ? payload.tasks : Array.isArray(payload) ? payload : [];
  if (overwrite) {
    const normalized = data.map((t) => normalizeTask({ ...t, createdAt: t.createdAt || nowIso() }));
    const next = { schemaVersion: SCHEMA_VERSION, tasks: normalized };
    saveStore(next);
    return normalized.length;
  }
  if (!merge) {
    // Replace but preserve schemaVersion and shape
    const normalized = data.map((t) => normalizeTask({ ...t, createdAt: t.createdAt || nowIso() }));
    const next = { schemaVersion: SCHEMA_VERSION, tasks: normalized };
    saveStore(next);
    return normalized.length;
  }
  // Merge: upsert by id
  const map = new Map(store.tasks.map((t) => [t.id, t]));
  for (const t of data) {
    const n = normalizeTask({ ...t, createdAt: t.createdAt || nowIso() });
    const existing = map.get(n.id);
    if (existing) {
      n.createdAt = existing.createdAt || n.createdAt;
    }
    map.set(n.id, { ...(existing || {}), ...n });
  }
  const merged = Array.from(map.values());
  saveStore({ schemaVersion: SCHEMA_VERSION, tasks: merged });
  return merged.length;
}

// Convenience helpers for status changes and completion tracking
export function markTaskCompleted(id) {
  const t = getTask(id);
  if (!t) return null;
  t.status = "done";
  t.completedAt = nowIso();
  return saveTask(t);
}

export function bulkSave(tasks = []) {
  const store = loadStore();
  const map = new Map(store.tasks.map((t) => [t.id, t]));
  for (const t of tasks) {
    const n = normalizeTask(t);
    const existing = map.get(n.id);
    if (existing) {
      n.createdAt = existing.createdAt || n.createdAt;
    }
    map.set(n.id, { ...(existing || {}), ...n, updatedAt: nowIso() });
  }
  const next = Array.from(map.values());
  saveStore({ schemaVersion: SCHEMA_VERSION, tasks: next });
  return next;
}

const taskRepo = {
  listTasks,
  getTask,
  saveTask,
  deleteTask,
  exportTasks,
  importTasks,
  markTaskCompleted,
  bulkSave,
};

export default taskRepo;
