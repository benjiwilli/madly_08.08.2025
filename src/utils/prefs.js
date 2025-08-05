// Lightweight per-user preference storage using localStorage with namespacing
// Keys are stored as `${namespace}:${userId}:${key}`

const getUserId = (auth) => auth?.user?.id || auth?.user?.email || 'anonymous';

const buildKey = (namespace, userId, key) => `${namespace}:${userId}:${key}`;

export function getPref(namespace, auth, key, fallback) {
  try {
    const userId = getUserId(auth);
    const fullKey = buildKey(namespace, userId, key);
    const raw = localStorage.getItem(fullKey);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function setPref(namespace, auth, key, value) {
  try {
    const userId = getUserId(auth);
    const fullKey = buildKey(namespace, userId, key);
    localStorage.setItem(fullKey, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function togglePref(namespace, auth, key, defaultValue = false) {
  const current = !!getPref(namespace, auth, key, defaultValue);
  const next = !current;
  setPref(namespace, auth, key, next);
  return next;
}

export function clearNamespace(namespace, auth) {
  try {
    const userId = getUserId(auth);
    const prefix = `${namespace}:${userId}:`;
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(prefix)) localStorage.removeItem(k);
    });
  } catch {}
}
