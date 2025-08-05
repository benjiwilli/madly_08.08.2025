import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

export default function useAutosaveForm({
  initialValues = {},
  userId = 'defaultUser',
  dealId = 'defaultDeal',
  localKeyPrefix = 'dealDraft',
  debounceMs = 600,
  onServerSave, // optional async (values) => Promise<void>
  onServerLoad, // optional async () => Promise<values>
}) {
  const storageKey = useMemo(() => {
    const safeUser = userId || 'defaultUser';
    const safeDeal = dealId || 'defaultDeal';
    return `${localKeyPrefix}:${safeUser}:${safeDeal}`;
  }, [userId, dealId, localKeyPrefix]);

  const [values, setValues] = useState(initialValues);
  const [dirty, setDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [restored, setRestored] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load from localStorage (and server if provided) on mount
  useEffect(() => {
    let restoredLocal = false;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        setValues((v) => ({ ...v, ...parsed.values }));
        setLastSaved(parsed.lastSaved || null);
        setRestored(true);
        restoredLocal = true;
      }
    } catch (_) {}

    (async () => {
      if (onServerLoad) {
        try {
          const serverVals = await onServerLoad();
          if (serverVals && typeof serverVals === 'object') {
            setValues((v) => ({ ...v, ...serverVals }));
            if (!restoredLocal) setRestored(true);
          }
        } catch (_) {}
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist to localStorage (debounced)
  const persistLocal = useRef(
    debounce((vals) => {
      try {
        const payload = { values: vals, lastSaved: new Date().toISOString() };
        localStorage.setItem(storageKey, JSON.stringify(payload));
        setLastSaved(payload.lastSaved);
      } catch (_) {}
    }, debounceMs)
  ).current;

  const setField = useCallback((name, value) => {
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      setDirty(true);
      persistLocal(next);
      return next;
    });
  }, [persistLocal]);

  const replaceAll = useCallback((nextValues) => {
    setValues(nextValues);
    setDirty(true);
    persistLocal(nextValues);
  }, [persistLocal]);

  const saveNow = useCallback(async () => {
    setSaving(true);
    try {
      // Ensure local is up-to-date immediately (flush debounce)
      try {
        const payload = { values, lastSaved: new Date().toISOString() };
        localStorage.setItem(storageKey, JSON.stringify(payload));
        setLastSaved(payload.lastSaved);
      } catch (_) {}

      if (onServerSave) {
        await onServerSave(values);
      }
      setDirty(false);
    } finally {
      setSaving(false);
    }
  }, [onServerSave, storageKey, values]);

  const clearDraft = useCallback(() => {
    try { localStorage.removeItem(storageKey); } catch (_) {}
    setDirty(false);
    setRestored(false);
  }, [storageKey]);

  return {
    values,
    setField,
    replaceAll,
    dirty,
    lastSaved,
    restored,
    saving,
    saveNow,
    clearDraft,
    storageKey,
  };
}
