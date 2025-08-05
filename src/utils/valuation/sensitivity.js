/**
 * Sensitivity Framework - pure orchestrators for one-way, two-way, tornado, and vectorized runs.
 * Inputs/params are engine-native units (decimals, base quantities). UI must convert at the boundary.
 *
 * @module sensitivity
 */

/**
 * @typedef {Record<string, any>} ParamVector
 */

/**
 * @callback RunEngine
 * @param {ParamVector} params
 * @returns {any} outputs - Deterministic outputs object for given params
 */

/**
 * @callback OutputSelector
 * @param {any} outputs
 * @returns {number} kpi - numeric KPI for delta computation
 */

/**
 * @callback DiffFn
 * @param {number} baseKpi
 * @param {number} newKpi
 * @returns {number} delta
 */

/**
 * @typedef {Object} Provenance
 * @property {string} baseHash
 * @property {string} overridesHash
 */

/**
 * @typedef {Object} OneWayRow
 * @property {any} value
 * @property {any} outputs
 * @property {number} [delta]
 * @property {number} [pctDelta]
 * @property {Provenance} provenance
 */

/**
 * @typedef {Object} TwoWayResult
 * @property {any[]} x
 * @property {any[]} y
 * @property {any[][]} grid
 * @property {(number|undefined)[][]} deltaGrid
 * @property {Provenance[][]} provenance
 */

/**
 * @typedef {Object} TornadoItem
 * @property {string} key
 * @property {number|undefined} base
 * @property {number|undefined} minus
 * @property {number|undefined} plus
 * @property {number} impactAbs
 * @property {'positive'|'negative'|'mixed'|'flat'} direction
 * @property {Provenance} minusProv
 * @property {Provenance} plusProv
 */

/**
 * @typedef {Object} VectorizeTask
 * @property {ParamVector} params
 * @property {string} [label]
 */

/**
 * @typedef {Object} VectorizeOptions
 * @property {number} [chunkSize=32]
 * @property {{ aborted?: boolean }} [signal] - minimal AbortSignal-like object supported
 */

/**
 * Canonicalize object deterministically (deep-sort keys) for stable hashing.
 * @param {any} v
 * @returns {any}
 */
function canonicalize(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(canonicalize);
  const keys = Object.keys(v).sort();
  const out = {};
  for (const k of keys) out[k] = canonicalize(v[k]);
  return out;
}

/**
 * FNV-1a 32-bit stable hash of canonical JSON.
 * @param {any} payload
 * @returns {string}
 */
function stableHash(payload) {
  const s = JSON.stringify(canonicalize(payload));
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return ('00000000' + h.toString(16)).slice(-8);
}

/**
 * Default output selector: try common valuation KPIs; otherwise NaN.
 * @type {OutputSelector}
 */
function defaultSelector(outputs) {
  if (!outputs || typeof outputs !== 'object') return NaN;
  // preference order: equityValue, irr, moic, npv
  if (typeof outputs.equityValue === 'number') return outputs.equityValue;
  if (typeof outputs.IRR === 'number') return outputs.IRR;
  if (typeof outputs.irr === 'number') return outputs.irr;
  if (typeof outputs.MOIC === 'number') return outputs.MOIC;
  if (typeof outputs.moic === 'number') return outputs.moic;
  if (typeof outputs.NPV === 'number') return outputs.NPV;
  if (typeof outputs.npv === 'number') return outputs.npv;
  return NaN;
}

/**
 * Compute provenance hashes for base and overrides.
 * @param {ParamVector} base
 * @param {Partial<ParamVector>} overrides
 * @returns {Provenance}
 */
function provenanceFor(base, overrides) {
  return {
    baseHash: stableHash({ params: base }),
    overridesHash: stableHash({ overrides })
  };
}

/**
 * Shallow override of base params with a single key/value.
 * Does not mutate inputs.
 * @param {ParamVector} base
 * @param {string} key
 * @param {any} value
 * @returns {ParamVector}
 */
function overrideOne(base, key, value) {
  return { ...base, [key]: value };
}

/**
 * Compute delta and pctDelta from base/new KPI.
 * @param {number} baseKpi
 * @param {number} newKpi
 * @returns {{ delta?: number, pctDelta?: number }}
 */
function computeDeltas(baseKpi, newKpi) {
  if (!Number.isFinite(baseKpi) || !Number.isFinite(newKpi)) return {};
  const delta = newKpi - baseKpi;
  const pctDelta = baseKpi !== 0 ? delta / baseKpi : undefined;
  return { delta, pctDelta };
}

/**
 * One-way sensitivity over a single key and value list.
 * Deterministic ordering follows values array.
 * @param {ParamVector} baseParams
 * @param {string} key
 * @param {any[]} values
 * @param {RunEngine} run
 * @param {{ outputSelector?: OutputSelector, diffFn?: DiffFn }} [opts]
 * @returns {OneWayRow[]}
 */
export function oneWay(baseParams, key, values, run, opts = {}) {
  if (!baseParams || typeof baseParams !== 'object') throw new Error('oneWay: baseParams required');
  if (typeof key !== 'string') throw new Error('oneWay: key must be string');
  if (!Array.isArray(values)) throw new Error('oneWay: values must be array');
  if (typeof run !== 'function') throw new Error('oneWay: run function required');

  const select = opts.outputSelector || defaultSelector;
  const baseOutputs = run(baseParams);
  const baseKpi = select(baseOutputs);

  return values.map((v) => {
    const params = overrideOne(baseParams, key, v);
    const outputs = run(params);
    const kpi = select(outputs);
    let delta, pctDelta;
    if (opts.diffFn && Number.isFinite(baseKpi) && Number.isFinite(kpi)) {
      delta = opts.diffFn(baseKpi, kpi);
      pctDelta = baseKpi !== 0 ? delta / baseKpi : undefined;
    } else {
      ({ delta, pctDelta } = computeDeltas(baseKpi, kpi));
    }
    return {
      value: v,
      outputs,
      delta,
      pctDelta,
      provenance: provenanceFor(baseParams, { [key]: v })
    };
  });
}

/**
 * Two-way sensitivity over two keys with two value arrays.
 * Returns a matrix aligned as grid[yIndex][xIndex].
 * @param {ParamVector} baseParams
 * @param {string} keyX
 * @param {any[]} valuesX
 * @param {string} keyY
 * @param {any[]} valuesY
 * @param {RunEngine} run
 * @param {{ outputSelector?: OutputSelector, diffFn?: DiffFn }} [opts]
 * @returns {TwoWayResult}
 */
export function twoWay(baseParams, keyX, valuesX, keyY, valuesY, run, opts = {}) {
  if (!Array.isArray(valuesX) || !Array.isArray(valuesY)) throw new Error('twoWay: valuesX/valuesY must be arrays');

  const select = opts.outputSelector || defaultSelector;
  const baseOutputs = run(baseParams);
  const baseKpi = select(baseOutputs);

  const grid = valuesY.map(() => Array(valuesX.length).fill(undefined));
  const deltaGrid = valuesY.map(() => Array(valuesX.length).fill(undefined));
  const prov = valuesY.map(() => Array(valuesX.length).fill(undefined));

  for (let yi = 0; yi < valuesY.length; yi++) {
    const vy = valuesY[yi];
    for (let xi = 0; xi < valuesX.length; xi++) {
      const vx = valuesX[xi];
      const params = { ...baseParams, [keyX]: vx, [keyY]: vy };
      const outputs = run(params);
      const kpi = select(outputs);
      grid[yi][xi] = outputs;

      if (Number.isFinite(baseKpi) && Number.isFinite(kpi)) {
        if (opts.diffFn) {
          const d = opts.diffFn(baseKpi, kpi);
          deltaGrid[yi][xi] = d;
        } else {
          deltaGrid[yi][xi] = kpi - baseKpi;
        }
      } else {
        deltaGrid[yi][xi] = undefined;
      }

      prov[yi][xi] = provenanceFor(baseParams, { [keyX]: vx, [keyY]: vy });
    }
  }

  return { x: valuesX, y: valuesY, grid, deltaGrid, provenance: prov };
}

/**
 * Tornado analysis: for each key, run -Δ and +Δ cases and rank by absolute impact.
 * rangesByKey is an object like { keyA: { minus: v1, plus: v2 }, keyB: { minus, plus } }.
 * @param {ParamVector} baseParams
 * @param {Record<string, { minus: any, plus: any }>} rangesByKey
 * @param {RunEngine} run
 * @param {{ outputSelector?: OutputSelector, diffFn?: DiffFn }} [opts]
 * @returns {TornadoItem[]}
 */
export function tornado(baseParams, rangesByKey, run, opts = {}) {
  if (!rangesByKey || typeof rangesByKey !== 'object') throw new Error('tornado: rangesByKey required');

  const select = opts.outputSelector || defaultSelector;
  const baseOutputs = run(baseParams);
  const baseKpi = select(baseOutputs);

  /** @type {TornadoItem[]} */
  const rows = [];

  for (const key of Object.keys(rangesByKey)) {
    const { minus, plus } = rangesByKey[key] || {};
    let minusVal, plusVal, direction = 'flat';
    let minusProv, plusProv;

    if (minus !== undefined) {
      const p = overrideOne(baseParams, key, minus);
      const o = run(p);
      const k = select(o);
      minusProv = provenanceFor(baseParams, { [key]: minus });
      minusVal = Number.isFinite(k) ? (opts.diffFn ? opts.diffFn(baseKpi, k) : k) : undefined;
    }
    if (plus !== undefined) {
      const p = overrideOne(baseParams, key, plus);
      const o = run(p);
      const k = select(o);
      plusProv = provenanceFor(baseParams, { [key]: plus });
      plusVal = Number.isFinite(k) ? (opts.diffFn ? opts.diffFn(baseKpi, k) : k) : undefined;
    }

    // Impact measured on KPI level (if diffFn provided, impacts are already deltas vs baseKpi)
    const baseNum = Number.isFinite(baseKpi) ? baseKpi : undefined;
    const minusDelta = minusVal !== undefined && baseNum !== undefined && !opts.diffFn ? minusVal - baseNum : (opts.diffFn ? minusVal : undefined);
    const plusDelta = plusVal !== undefined && baseNum !== undefined && !opts.diffFn ? plusVal - baseNum : (opts.diffFn ? plusVal : undefined);

    const absMinus = typeof minusDelta === 'number' ? Math.abs(minusDelta) : 0;
    const absPlus = typeof plusDelta === 'number' ? Math.abs(plusDelta) : 0;
    const impactAbs = Math.max(absMinus, absPlus);

    if (typeof minusDelta === 'number' && typeof plusDelta === 'number') {
      direction = minusDelta <= 0 && plusDelta >= 0 ? 'positive'
        : minusDelta >= 0 && plusDelta <= 0 ? 'negative'
        : 'mixed';
    } else if (typeof minusDelta === 'number' || typeof plusDelta === 'number') {
      direction = 'mixed';
    } else {
      direction = 'flat';
    }

    rows.push({
      key,
      base: baseNum,
      minus: typeof minusVal === 'number' ? minusVal : undefined,
      plus: typeof plusVal === 'number' ? plusVal : undefined,
      impactAbs,
      direction,
      minusProv: minusProv || { baseHash: stableHash({ params: baseParams }), overridesHash: stableHash({ overrides: { [key]: minus } }) },
      plusProv: plusProv || { baseHash: stableHash({ params: baseParams }), overridesHash: stableHash({ overrides: { [key]: plus } }) }
    });
  }

  // Sort by impact descending, stable by key
  rows.sort((a, b) => b.impactAbs - a.impactAbs || a.key.localeCompare(b.key));
  return rows;
}

/**
 * Vectorized batch runner with chunking and abort support.
 * @param {VectorizeTask[]} tasks
 * @param {RunEngine} run
 * @param {VectorizeOptions} [options]
 * @returns {Promise<any[]>} outputs array aligned to tasks
 */
export async function vectorize(tasks, run, options = {}) {
  if (!Array.isArray(tasks)) throw new Error('vectorize: tasks must be array');
  if (typeof run !== 'function') throw new Error('vectorize: run function required');

  const chunkSize = Math.max(1, options.chunkSize ?? 32);
  const out = [];
  for (let i = 0; i < tasks.length; i += chunkSize) {
    if (options.signal?.aborted) break;
    const slice = tasks.slice(i, i + chunkSize);
    // Synchronous engines still work; wrap via Promise.resolve to unify
    const results = await Promise.all(slice.map(t => Promise.resolve(run(t.params))));
    out.push(...results);
  }
  return out;
}

// Internal helpers exposure for testing
export const _internal = { stableHash, canonicalize, defaultSelector, provenanceFor, overrideOne, computeDeltas };
