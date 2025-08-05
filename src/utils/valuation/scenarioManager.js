/**
 * Scenario Manager - deterministic, in-memory adapter with stable hashing and serialization.
 * Engine-facing params are stored in engine-native units (decimals etc.). UI must convert at boundary.
 *
 * @module scenarioManager
 */

/**
 * @typedef {Record<string, any>} ParamVector
 */

/**
 * @typedef {Object} Scenario
 * @property {string} id - Stable hash id derived from canonical payload
 * @property {string} name
 * @property {ParamVector} params
 * @property {Object.<string, any>} [metadata]
 * @property {string} createdAt - ISO timestamp
 * @property {string} updatedAt - ISO timestamp
 * @property {string} baseHash - provenance of base param vector
 */

/**
 * @typedef {Object} DiffEntry
 * @property {any} from
 * @property {any} to
 * @property {number} [delta] - numeric delta if applicable
 * @property {number} [pctDelta] - fractional delta (decimal), undefined if from is 0 or non-numeric
 */

/**
 * @typedef {Object.<string, DiffEntry|ParamDiff>} ParamDiff
 */

const VERSION = 'scenario-manager@1.0.0';

/**
 * Canonicalize an object for stable hashing: deep sort keys and stringify deterministically.
 * @param {any} v
 * @returns {any}
 */
function canonicalize(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(canonicalize);
  const keys = Object.keys(v).sort();
  const out = {};
  for (const k of keys) {
    out[k] = canonicalize(v[k]);
  }
  return out;
}

/**
 * Simple stable hash (FNV-1a 32-bit) over canonical JSON string.
 * This is deterministic across environments and sufficient for ids.
 * @param {any} payload
 * @returns {string}
 */
function stableHash(payload) {
  const s = JSON.stringify(canonicalize(payload));
  let h = 0x811c9dc5; // FNV offset basis
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    // 32-bit FNV prime = 16777619
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return ('00000000' + h.toString(16)).slice(-8);
}

/**
 * Deep diff two param vectors with numeric deltas where applicable.
 * @param {ParamVector} a
 * @param {ParamVector} b
 * @returns {ParamDiff}
 */
function diffParams(a, b) {
  const keys = Array.from(new Set([...Object.keys(a || {}), ...Object.keys(b || {})])).sort();
  const res = {};
  for (const k of keys) {
    const va = a?.[k];
    const vb = b?.[k];
    if (va === vb) continue;

    if (va && typeof va === 'object' && !Array.isArray(va) && vb && typeof vb === 'object' && !Array.isArray(vb)) {
      const child = diffParams(va, vb);
      if (Object.keys(child).length) res[k] = child;
    } else if (typeof va === 'number' && typeof vb === 'number' && Number.isFinite(va) && Number.isFinite(vb)) {
      const delta = vb - va;
      const pctDelta = va !== 0 ? delta / va : undefined;
      res[k] = { from: va, to: vb, delta, pctDelta };
    } else {
      res[k] = { from: va, to: vb };
    }
  }
  return res;
}

/**
 * Internal store; in-memory adapter.
 * @type {Map<string, Scenario>}
 */
const store = new Map();

/**
 * Build scenario id from payload deterministically.
 * @param {Omit<Scenario, 'id' | 'createdAt' | 'updatedAt'>} partial
 * @returns {string}
 */
function buildId(partial) {
  return stableHash({ version: VERSION, scenario: partial });
}

/**
 * Create a scenario. If a scenario with identical payload exists, it's idempotent by id.
 * @param {string} name
 * @param {ParamVector} paramVector
 * @param {Object} [metadata]
 * @returns {Scenario}
 */
export function createScenario(name, paramVector, metadata = {}) {
  if (!name || typeof name !== 'string') throw new Error('createScenario: name required');
  if (!paramVector || typeof paramVector !== 'object') throw new Error('createScenario: paramVector required');

  const baseHash = stableHash({ params: paramVector });
  const now = new Date().toISOString();
  const payload = { name, params: paramVector, metadata, baseHash };
  const id = buildId(payload);
  const existing = store.get(id);
  if (existing) return existing;

  const scenario = { id, name, params: paramVector, metadata, createdAt: now, updatedAt: now, baseHash };
  store.set(id, scenario);
  return scenario;
}

/**
 * List all scenarios (stable name ascending then createdAt).
 * @returns {Scenario[]}
 */
export function listScenarios() {
  return Array.from(store.values()).sort((a, b) => (a.name || '').localeCompare(b.name || '') || (a.createdAt || '').localeCompare(b.createdAt || ''));
}

/**
 * Get scenario by id.
 * @param {string} id
 * @returns {Scenario | undefined}
 */
export function getScenario(id) {
  return store.get(id);
}

/**
 * Update a scenario's params or rename. If params change, id is recomputed (immutable-by-id model).
 * Returns the updated scenario (possibly with a new id). The old entry is removed if id changed.
 * @param {string} id
 * @param {{ params?: ParamVector, name?: string, metadata?: Object }} patch
 * @returns {Scenario}
 */
export function updateScenario(id, patch) {
  const cur = store.get(id);
  if (!cur) throw new Error('updateScenario: not found');

  const next = {
    name: patch?.name ?? cur.name,
    params: patch?.params ?? cur.params,
    metadata: patch?.metadata ?? cur.metadata,
    baseHash: stableHash({ params: patch?.params ?? cur.params })
  };
  const newId = buildId(next);
  const now = new Date().toISOString();
  const updated = {
    id: newId,
    name: next.name,
    params: next.params,
    metadata: next.metadata,
    createdAt: cur.createdAt,
    updatedAt: now,
    baseHash: next.baseHash
  };
  if (newId !== id) {
    store.delete(id);
  }
  store.set(newId, updated);
  return updated;
}

/**
 * Delete a scenario by id.
 * @param {string} id
 * @returns {boolean}
 */
export function deleteScenario(id) {
  return store.delete(id);
}

/**
 * Deep param diff with numeric deltas.
 * @param {Scenario|string} a - scenario or id
 * @param {Scenario|string} b - scenario or id
 * @returns {ParamDiff}
 */
export function diff(a, b) {
  const sa = typeof a === 'string' ? store.get(a) : a;
  const sb = typeof b === 'string' ? store.get(b) : b;
  if (!sa || !sb) throw new Error('diff: scenario(s) not found');
  return diffParams(sa.params, sb.params);
}

/**
 * Serialize in-memory scenarios for persistence.
 * @returns {{ version: string, scenarios: Scenario[] }}
 */
export function serialize() {
  return {
    version: VERSION,
    scenarios: listScenarios()
  };
}

/**
 * Replace in-memory store with deserialized payload. Returns loaded scenarios.
 * @param {{ version: string, scenarios: Scenario[] }} blob
 * @returns {Scenario[]}
 */
export function deserialize(blob) {
  if (!blob || typeof blob !== 'object') throw new Error('deserialize: blob required');
  if (!Array.isArray(blob.scenarios)) throw new Error('deserialize: scenarios array required');
  store.clear();
  for (const s of blob.scenarios) {
    // lightweight validation
    if (!s || typeof s !== 'object') continue;
    const id = s.id || buildId({ name: s.name, params: s.params, metadata: s.metadata, baseHash: s.baseHash });
    const createdAt = s.createdAt || new Date().toISOString();
    const updatedAt = s.updatedAt || createdAt;
    const baseHash = s.baseHash || stableHash({ params: s.params });
    store.set(id, {
      id,
      name: s.name,
      params: s.params,
      metadata: s.metadata || {},
      createdAt,
      updatedAt,
      baseHash
    });
  }
  return listScenarios();
}

// Expose hash helpers for provenance alignment with future modelRun module
export const _internal = { stableHash, canonicalize, diffParams, VERSION };
