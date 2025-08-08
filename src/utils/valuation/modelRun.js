/**
 * Model run capture, stable hashing, diffs, and lightweight schema validation.
 * Engines are expected to be pure and deterministic given the same inputs and seed.
 *
 * Exports:
 *  - captureRun({ inputs, engineName, engineVersion, seed, outputs, metadata })
 *  - stableHash(value[, opts])
 *  - diffRuns(a, b[, opts])
 *  - validateRunPayload(payload, inputSchema, outputSchema)
 *
 * JSDoc typedefs included below for IDE support and documentation.
 */

/**
 * @typedef {Object} VersionInfo
 * @property {string} engineName
 * @property {string} engineVersion
 * @property {string} [uiVersion]
 * @property {string} [libVersion]
 */

/**
 * @typedef {Object} ModelRunPayload
 * @property {string} id
 * @property {string} timestamp ISO string
 * @property {string} hash
 * @property {VersionInfo} version
 * @property {number|string|null} [seed] deterministic RNG seed used by engines
 * @property {any} inputs canonicalized inputs (engine decimals, not UI percents)
 * @property {any} outputs engine outputs
 * @property {Record<string, any>} [metadata] free-form metadata (scenario tags, user, etc.)
 */

/**
 * @typedef {Object} DiffNumber
 * @property {'number'} type
 * @property {number} a
 * @property {number} b
 * @property {number} diff
 * @property {number|null} pctDiff null if a===0
 */

/**
 * @typedef {Object} DiffGeneric
 * @property {'added'|'removed'|'changed'} kind
 * @property {string} path dot-separated path
 * @property {any} [a]
 * @property {any} [b]
 * @property {DiffNumber|any} [detail]
 */

/**
 * @typedef {Object} RunDiff
 * @property {DiffGeneric[]} inputs
 * @property {DiffGeneric[]} outputs
 */

/**
 * Create a canonical JSON string with stable key ordering.
 * @param {any} value
 * @returns {string}
 */
function canonicalStringify(value) {
  const seen = new WeakSet();
  const stringify = (v) => {
    if (v === null || typeof v !== 'object') {
      // ensure numbers serialize consistently (e.g., -0)
      if (typeof v === 'number') {
        if (!Number.isFinite(v)) return JSON.stringify(String(v));
        // Normalize -0 to 0
        return JSON.stringify(Object.is(v, -0) ? 0 : v);
      }
      return JSON.stringify(v);
    }
    if (seen.has(v)) return JSON.stringify('[Circular]');
    seen.add(v);

    if (Array.isArray(v)) {
      const items = v.map((it) => stringify(it)).join(',');
      return `[${items}]`;
    }
    const keys = Object.keys(v).sort();
    const body = keys.map((k) => `${JSON.stringify(k)}:${stringify(v[k])}`).join(',');
    return `{${body}}`;
  };
  return stringify(value);
}

/**
 * SHA-256 for Node and browser environments.
 * @param {string} s
 * @returns {Promise<string>} hex digest
 */
async function sha256(s) {
  // Browser
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const enc = new TextEncoder();
    const data = enc.encode(s);
    const hash = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Node
  try {
    const { createHash } = await import('node:crypto');
    return createHash('sha256').update(s).digest('hex');
  } catch (e) {
    // Fallback non-crypto (not recommended, but avoids hard crash in weird envs)
    let hash = 0;
    for (let i = 0; i < s.length; i += 1) {
      hash = (hash * 31 + s.charCodeAt(i)) | 0;
    }
    return `x${(hash >>> 0).toString(16)}`;
  }
}

/**
 * Compute a stable hash from a value with optional version/seed material.
 * The canonical JSON plus version tuple and seed ensures stable identity.
 * @param {any} value
 * @param {{ seed?: number|string|null, engineName?: string, engineVersion?: string, uiVersion?: string, libVersion?: string }} [opts]
 * @returns {Promise<string>}
 */
export async function stableHash(value, opts = {}) {
  const canon = canonicalStringify(value);
  const material = canonicalStringify({
    canon,
    seed: opts.seed ?? null,
    engineName: opts.engineName ?? null,
    engineVersion: opts.engineVersion ?? null,
    uiVersion: opts.uiVersion ?? null,
    libVersion: opts.libVersion ?? null,
  });
  return sha256(material);
}

/**
 * Lightweight deep clone via canonical stringify (preserves stable ordering).
 * @param {any} v
 * @returns {any}
 */
function deepCloneStable(v) {
  const s = canonicalStringify(v);
  return JSON.parse(s);
}

/**
 * Produce a diff list between two values.
 * Handles primitives, arrays, and plain objects; number epsilon tolerance.
 * @param {any} a
 * @param {any} b
 * @param {{ epsilon?: number, basePath?: string }} [opts]
 * @returns {DiffGeneric[]}
 */
function diffAny(a, b, opts = {}) {
  const epsilon = opts.epsilon ?? 1e-9;
  const basePath = opts.basePath ?? '';

  const pathJoin = (p, k) => (p ? `${p}.${k}` : String(k));

  // Strict equal including NaN check
  const bothNaN = typeof a === 'number' && typeof b === 'number' && Number.isNaN(a) && Number.isNaN(b);
  if (a === b || bothNaN) return [];

  const typeA = Array.isArray(a) ? 'array' : (a === null ? 'null' : typeof a);
  const typeB = Array.isArray(b) ? 'array' : (b === null ? 'null' : typeof b);

  if (typeA !== typeB) {
    return [{ kind: 'changed', path: basePath, a, b }];
  }

  if (typeof a === 'number' && typeof b === 'number') {
    const diff = b - a;
    const pctDiff = a === 0 ? null : diff / Math.abs(a);
    const effective = Math.max(epsilon ?? 0, 1e-9); // guard against float noise
    if (Math.abs(diff) <= effective) return [];
    return [{
      kind: 'changed',
      path: basePath,
      a,
      b,
      detail: { type: 'number', a, b, diff, pctDiff },
    }];
  }

  if (typeA === 'array') {
    const diffs = [];
    if (a.length !== b.length) {
      diffs.push({ kind: 'changed', path: `${basePath}.length`, a: a.length, b: b.length });
    }
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i += 1) {
      const sub = diffAny(a[i], b[i], { epsilon, basePath: pathJoin(basePath, i) });
      diffs.push(...sub);
    }
    return diffs;
  }

  if (typeA === 'object') {
    const diffs = [];
    const keysA = Object.keys(a || {}).sort();
    const keysB = Object.keys(b || {}).sort();
    const all = Array.from(new Set([...keysA, ...keysB])).sort();
    for (const k of all) {
      if (!(k in a)) {
        diffs.push({ kind: 'added', path: pathJoin(basePath, k), b: b[k] });
      } else if (!(k in b)) {
        diffs.push({ kind: 'removed', path: pathJoin(basePath, k), a: a[k] });
      } else {
        const sub = diffAny(a[k], b[k], { epsilon, basePath: pathJoin(basePath, k) });
        diffs.push(...sub);
      }
    }
    return diffs;
  }

  // Fallback primitive compare
  return [{ kind: 'changed', path: basePath, a, b }];
}

/**
 * Compute structured diffs for run inputs and outputs.
 * @param {ModelRunPayload|{payload?: ModelRunPayload, inputs?:any, outputs?:any}} runA
 * @param {ModelRunPayload|{payload?: ModelRunPayload, inputs?:any, outputs?:any}} runB
 * @param {{ epsilon?: number }} [opts]
 * @returns {RunDiff}
 */
export function diffRuns(runA, runB, opts = {}) {
  const aInputs = runA?.inputs ?? runA?.payload?.inputs ?? null;
  const bInputs = runB?.inputs ?? runB?.payload?.inputs ?? null;
  const aOutputs = runA?.outputs ?? runA?.payload?.outputs ?? null;
  const bOutputs = runB?.outputs ?? runB?.payload?.outputs ?? null;

  return {
    inputs: diffAny(aInputs, bInputs, { epsilon: opts.epsilon }),
    outputs: diffAny(aOutputs, bOutputs, { epsilon: opts.epsilon }),
  };
}

/**
 * @typedef {Object} Schema
 * @property {'number'|'string'|'boolean'|'object'|'array'|'any'} type
 * @property {boolean} [required]
 * @property {number} [min]
 * @property {number} [max]
 * @property {any[]} [enum]
 * @property {Object<string, Schema>} [shape] for objects
 * @property {Schema} [items] for arrays
 * @property {boolean} [nullable] allow null
 */

/**
 * Lightweight schema validator.
 * Returns { valid, errors[] } rather than throwing.
 * @param {any} value
 * @param {Schema} schema
 * @param {string} [path]
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateAgainstSchema(value, schema, path = '') {
  const errors = [];

  const t = schema.type;
  const here = path || '(root)';

  if ((value === null || value === undefined)) {
    if (schema.required && !schema.nullable) {
      errors.push(`${here}: required`);
    } else if (value === null && !schema.nullable) {
      errors.push(`${here}: null not allowed`);
    }
    return { valid: errors.length === 0, errors };
  }

  const actualType = Array.isArray(value) ? 'array' : (value === null ? 'null' : typeof value);
  if (t !== 'any') {
    if (t === 'array') {
      if (!Array.isArray(value)) {
        errors.push(`${here}: expected array, got ${actualType}`);
        return { valid: false, errors };
      }
      if (schema.items) {
        value.forEach((v, i) => {
          const res = validateAgainstSchema(v, schema.items, `${here}[${i}]`);
          errors.push(...res.errors);
        });
      }
    } else if (t === 'object') {
      if (actualType !== 'object' || Array.isArray(value)) {
        errors.push(`${here}: expected object, got ${actualType}`);
        return { valid: false, errors };
      }
      if (schema.shape) {
        const keys = Object.keys(schema.shape);
        for (const k of keys) {
          const subSchema = schema.shape[k];
          const res = validateAgainstSchema(value[k], subSchema, path ? `${path}.${k}` : k);
          errors.push(...res.errors);
        }
      }
    } else if (t !== actualType) {
      errors.push(`${here}: expected ${t}, got ${actualType}`);
      return { valid: false, errors };
    }
  }

  if (t === 'number') {
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) errors.push(`${here}: number must be finite`);
      if (schema.min !== undefined && value < schema.min) errors.push(`${here}: < min ${schema.min}`);
      if (schema.max !== undefined && value > schema.max) errors.push(`${here}: > max ${schema.max}`);
    }
  }

  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${here}: not in enum ${JSON.stringify(schema.enum)}`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate a run payload against input/output schemas.
 * @param {Partial<ModelRunPayload>|any} payload
 * @param {Schema} inputSchema
 * @param {Schema} outputSchema
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateRunPayload(payload, inputSchema, outputSchema) {
  const errs = [];
  if (!payload) return { valid: false, errors: ['payload missing'] };

  const { valid: vin, errors: ein } = validateAgainstSchema(payload.inputs, inputSchema, 'inputs');
  const { valid: vout, errors: eout } = validateAgainstSchema(payload.outputs, outputSchema, 'outputs');
  errs.push(...ein, ...eout);

  if (!payload.version || typeof payload.version.engineName !== 'string' || typeof payload.version.engineVersion !== 'string') {
    errs.push('version.engineName and version.engineVersion are required');
  }
  return { valid: vin && vout && errs.length === 0, errors: errs };
}

/**
 * Capture a model run: normalize payload, compute stable hash, and return run object.
 * id is derived from hash (full hash), timestamp is ISO string.
 * @param {Object} params
 * @param {any} params.inputs engine inputs (decimals in engine space)
 * @param {string} params.engineName
 * @param {string} params.engineVersion
 * @param {number|string|null} [params.seed]
 * @param {any} params.outputs engine outputs
 * @param {Record<string, any>} [params.metadata]
 * @param {{ uiVersion?: string, libVersion?: string }} [params.versions]
 * @returns {Promise<ModelRunPayload>}
 */
export async function captureRun({
  inputs,
  engineName,
  engineVersion,
  seed = null,
  outputs,
  metadata = {},
  versions = {},
}) {
  const timestamp = new Date().toISOString();

  // clone stabilized to avoid consumer mutations altering the captured object
  const payload = {
    inputs: deepCloneStable(inputs),
    outputs: deepCloneStable(outputs),
    metadata: deepCloneStable(metadata),
    version: {
      engineName,
      engineVersion,
      uiVersion: versions.uiVersion ?? null,
      libVersion: versions.libVersion ?? null,
    },
    seed,
    timestamp,
  };

  const hash = await stableHash(
    {
      inputs: payload.inputs,
      outputs: payload.outputs,
      metadata: payload.metadata,
    },
    {
      seed,
      engineName,
      engineVersion,
      uiVersion: payload.version.uiVersion ?? undefined,
      libVersion: payload.version.libVersion ?? undefined,
    },
  );

  const id = hash;

  return {
    id,
    hash,
    timestamp,
    ...payload,
  };
}

/**
 * Convenience helpers for export/import of runs.
 */

/**
 * Serialize a run to pretty JSON for export.
 * @param {ModelRunPayload} run
 * @returns {string}
 */
export function exportRun(run) {
  // maintain stable key order via canonical then pretty-print the parsed value
  const canon = canonicalStringify(run);
  return JSON.stringify(JSON.parse(canon), null, 2);
}

/**
 * Parse a run JSON string. Does not validate schemas by default.
 * @param {string} json
 * @returns {ModelRunPayload}
 */
export function importRun(json) {
  const obj = JSON.parse(json);
  // ensure presence of minimal fields
  if (!obj.id && obj.hash) obj.id = obj.hash;
  return obj;
}

export default {
  captureRun,
  stableHash,
  diffRuns,
  validateRunPayload,
  validateAgainstSchema,
  exportRun,
  importRun,
};
