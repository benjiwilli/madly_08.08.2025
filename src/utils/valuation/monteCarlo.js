/**
 * Monte Carlo Engine (pure, deterministic with seed)
 * - Seeded RNG (Mulberry32)
 * - Distributions: normal, lognormal, triangular, uniform
 * - Correlation via Cholesky decomposition on correlation matrix
 * - Bounds enforcement (hard clip); optional transform for UI->engine conversion
 * - Deterministic: same seed + spec => same samples and outputs
 *
 * API
 * runMonteCarlo({
 *   N,
 *   seed,
 *   spec: [
 *     { key, dist, params, bounds?: { min?: number, max?: number }, transform?: (x:any)=>any }
 *   ],
 *   correlate?: { keys: string[], corr: number[][] }, // symmetric PSD matrix
 *   run: (params: Record<string, any>) => any, // engine function
 *   outputSelector?: (outputs:any) => number // primary KPI for percentiles
 * })
 * => {
 *   samples: Record<string, number[]>
 *   outputs: any[]
 *   percentiles: Record<string, number> // P5, P50, P95 on selected KPI
 *   diagnostics: { realizedCorr?: number[][], seed: number, N: number }
 * }
 */

 /**
  * @typedef {Object} DriverSpec
  * @property {string} key
  * @property {'normal'|'lognormal'|'triangular'|'uniform'} dist
  * @property {Record<string, number>} params
  * @property {{ min?: number, max?: number }} [bounds]
  * @property {(x:number)=>number} [transform] // for UI->engine mapping when needed
  */

/**
 * Mulberry32 deterministic PRNG
 * @param {number} a
 */
function mulberry32(a) {
  return function() {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Box-Muller transform to standard normal
 * @param {()=>number} rng - uniform (0,1)
 */
function stdNormal(rng) {
  // Avoid 0 in log
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  const mag = Math.sqrt(-2.0 * Math.log(u));
  const z0 = mag * Math.cos(2.0 * Math.PI * v);
  // const z1 = mag * Math.sin(2.0 * Math.PI * v);
  return z0;
}

/**
 * Sample uncorrelated vector Z ~ N(0, I) using RNG
 * @param {()=>number} rng
 * @param {number} k
 * @returns {number[]}
 */
function sampleStdNormalVector(rng, k) {
  const z = new Array(k);
  for (let i = 0; i < k; i++) z[i] = stdNormal(rng);
  return z;
}

/**
 * Cholesky decomposition (lower triangular) for symmetric positive semi-definite matrix
 * @param {number[][]} A
 * @returns {number[][]}
 */
function cholesky(A) {
  const n = A.length;
  const L = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = A[i][j];
      for (let k = 0; k < j; k++) sum -= L[i][k] * L[j][k];
      if (i === j) {
        if (sum <= 0) throw new Error('cholesky: matrix not positive definite');
        L[i][j] = Math.sqrt(sum);
      } else {
        L[i][j] = sum / L[j][j];
      }
    }
  }
  return L;
}

/**
 * Multiply lower-triangular matrix L by vector z
 * @param {number[][]} L
 * @param {number[]} z
 * @returns {number[]}
 */
function L_times_z(L, z) {
  const n = L.length;
  const y = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j <= i; j++) s += L[i][j] * z[j];
    y[i] = s;
  }
  return y;
}

/**
 * Distribution samplers (given standard normal input when correlating)
 */
const samplers = {
  normal: (rng, params, z) => {
    const mu = params.mu ?? 0;
    const sigma = params.sigma ?? 1;
    const base = Number.isFinite(z) ? z : stdNormal(rng);
    return mu + sigma * base;
  },
  lognormal: (rng, params, z) => {
    const mu = params.mu ?? 0;
    const sigma = params.sigma ?? 1;
    const base = Number.isFinite(z) ? z : stdNormal(rng);
    return Math.exp(mu + sigma * base);
  },
  triangular: (rng, params) => {
    const a = params.a ?? 0;
    const b = params.b ?? 1;
    const c = params.c ?? ((a + b) / 2);
    if (!(a <= c && c <= b)) throw new Error('triangular: require a <= c <= b');
    const u = rng();
    const Fc = (c - a) / (b - a);
    if (u < Fc) return a + Math.sqrt(u * (b - a) * (c - a));
    return b - Math.sqrt((1 - u) * (b - a) * (b - c));
  },
  uniform: (rng, params) => {
    const a = params.a ?? 0;
    const b = params.b ?? 1;
    return a + (b - a) * rng();
  }
};

/**
 * Clip to bounds if provided
 * @param {number} x
 * @param {{min?:number, max?:number}} [bounds]
 */
function enforceBounds(x, bounds) {
  if (!bounds) return x;
  let y = x;
  if (Number.isFinite(bounds.min)) y = Math.max(y, bounds.min);
  if (Number.isFinite(bounds.max)) y = Math.min(y, bounds.max);
  return y;
}

/**
 * Percentile for numeric array (deterministic, nearest-rank interpolation)
 * @param {number[]} xs
 * @param {number} pct - 0..1
 */
function percentile(xs, pct) {
  const arr = xs.filter(Number.isFinite).slice().sort((a, b) => a - b);
  if (!arr.length) return NaN;
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor((arr.length - 1) * pct)));
  return arr[idx];
}

/**
 * Compute realized correlation matrix from samples matrix (N x K)
 * @param {number[][]} samples
 * @returns {number[][]}
 */
function realizedCorr(samples) {
  const N = samples.length;
  if (!N) return [];
  const K = samples[0].length;
  const means = new Array(K).fill(0);
  for (let n = 0; n < N; n++) for (let k = 0; k < K; k++) means[k] += samples[n][k];
  for (let k = 0; k < K; k++) means[k] /= N;

  const cov = Array.from({ length: K }, () => Array(K).fill(0));
  for (let n = 0; n < N; n++) {
    for (let i = 0; i < K; i++) {
      const di = samples[n][i] - means[i];
      for (let j = 0; j <= i; j++) {
        const dj = samples[n][j] - means[j];
        cov[i][j] += di * dj;
      }
    }
  }
  for (let i = 0; i < K; i++) for (let j = 0; j <= i; j++) cov[i][j] /= (N - 1 || 1);
  // symmetrize and convert to correlation
  const corr = Array.from({ length: K }, () => Array(K).fill(0));
  for (let i = 0; i < K; i++) {
    const vi = Math.sqrt(cov[i][i] || 1e-12);
    for (let j = 0; j < K; j++) {
      const vj = Math.sqrt(cov[j][j] || 1e-12);
      const c = i >= j ? cov[i][j] : cov[j][i];
      corr[i][j] = c / (vi * vj);
    }
  }
  return corr;
}

/**
 * Run Monte Carlo sampling with optional correlation, producing samples, outputs, percentiles, diagnostics.
 * @param {{
 *  N: number,
 *  seed: number,
 *  spec: DriverSpec[],
 *  correlate?: { keys: string[], corr: number[][] },
 *  run: (params: Record<string, any>) => any,
 *  outputSelector?: (outputs:any) => number
 * }} input
 */
export function runMonteCarlo(input) {
  const { N, seed, spec, correlate, run, outputSelector } = input || {};
  if (!Number.isFinite(N) || N <= 0) throw new Error('runMonteCarlo: N must be positive integer');
  if (!Number.isFinite(seed)) throw new Error('runMonteCarlo: seed required');
  if (!Array.isArray(spec) || spec.length === 0) throw new Error('runMonteCarlo: spec must be non-empty array');
  if (typeof run !== 'function') throw new Error('runMonteCarlo: run function required');

  const rng = mulberry32(Math.floor(seed) >>> 0);

  // Order drivers consistently (as provided)
  const keys = spec.map(s => s.key);
  const K = spec.length;

  // Prepare correlation if provided
  let L = null;
  let corrIndex = null;
  if (correlate?.keys?.length) {
    if (!Array.isArray(correlate.corr) || correlate.corr.length !== correlate.keys.length) throw new Error('runMonteCarlo: invalid correlation matrix');
    // Map correlate.keys to indices in spec
    corrIndex = correlate.keys.map(k => {
      const idx = keys.indexOf(k);
      if (idx === -1) throw new Error(`runMonteCarlo: correlation key "${k}" not in spec`);
      return idx;
    });
    // Build correlation matrix aligned to spec order
    const M = K;
    const A = Array.from({ length: M }, () => Array(M).fill(0));
    for (let i = 0; i < M; i++) A[i][i] = 1;
    for (let i = 0; i < corrIndex.length; i++) {
      for (let j = 0; j < corrIndex.length; j++) {
        A[corrIndex[i]][corrIndex[j]] = correlate.corr[i][j];
      }
    }
    L = cholesky(A);
  }

  // Sample storage
  const sampleMap = Object.fromEntries(keys.map(k => [k, new Array(N)]));
  const outputs = new Array(N);
  const kpi = new Array(N);

  for (let n = 0; n < N; n++) {
    // Generate z ~ N(0, I) and correlate if needed
    const z = L ? L_times_z(L, sampleStdNormalVector(rng, K)) : sampleStdNormalVector(rng, K);

    // Sample each driver deterministically
    const params = {};
    for (let i = 0; i < K; i++) {
      const s = spec[i];
      const sampler = samplers[s.dist];
      if (!sampler) throw new Error(`runMonteCarlo: unsupported dist "${s.dist}"`);
      const zi = L ? z[i] : undefined;
      const raw = sampler(rng, s.params || {}, zi);
      const clipped = enforceBounds(raw, s.bounds);
      params[s.key] = typeof s.transform === 'function' ? s.transform(clipped) : clipped;
      sampleMap[s.key][n] = params[s.key];
    }

    const out = run(params);
    outputs[n] = out;
    const sel = typeof outputSelector === 'function' ? outputSelector(out) : defaultSelector(out);
    kpi[n] = sel;
  }

  // Compute percentiles on KPI
  const percentiles = {
    P5: percentile(kpi, 0.05),
    P50: percentile(kpi, 0.5),
    P95: percentile(kpi, 0.95)
  };

  // Diagnostics
  let diag = { seed, N };
  if (L) {
    // Build sample matrix in spec order for realized correlation
    const matrix = Array.from({ length: N }, (_, r) => keys.map(k => sampleMap[k][r]));
    diag = { ...diag, realizedCorr: realizedCorr(matrix) };
  }

  return { samples: sampleMap, outputs, percentiles, diagnostics: diag };
}

/**
 * Default KPI selector: equityValue, IRR, MOIC, NPV, else NaN.
 * @param {any} outputs
 */
function defaultSelector(outputs) {
  if (!outputs || typeof outputs !== 'object') return NaN;
  if (typeof outputs.equityValue === 'number') return outputs.equityValue;
  if (typeof outputs.IRR === 'number') return outputs.IRR;
  if (typeof outputs.irr === 'number') return outputs.irr;
  if (typeof outputs.MOIC === 'number') return outputs.MOIC;
  if (typeof outputs.moic === 'number') return outputs.moic;
  if (typeof outputs.NPV === 'number') return outputs.NPV;
  if (typeof outputs.npv === 'number') return outputs.npv;
  return NaN;
}

export const _internal = {
  mulberry32,
  stdNormal,
  sampleStdNormalVector,
  cholesky,
  L_times_z,
  samplers,
  enforceBounds,
  percentile,
  realizedCorr,
  defaultSelector
};
