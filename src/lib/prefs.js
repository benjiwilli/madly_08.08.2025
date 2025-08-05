// Simple per-user preference storage with namespaced keys
// Usage: getPref(userId, 'dashboard.mode'), setPref(userId, 'dashboard.mode', value)

const ns = (userId, key) => `cppdl:${userId || 'anon'}:${key}`;

export function getPref(userId, key, defaultValue = null) {
  try {
    const v = localStorage.getItem(ns(userId, key));
    return v === null ? defaultValue : JSON.parse(v);
  } catch {
    return defaultValue;
  }
}

export function setPref(userId, key, value) {
  try {
    localStorage.setItem(ns(userId, key), JSON.stringify(value));
  } catch {
    /* ignore quota */
  }
}

export function togglePref(userId, key, defaultValue = false) {
  const next = !getPref(userId, key, defaultValue);
  setPref(userId, key, next);
  return next;
}
