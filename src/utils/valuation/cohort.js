/**
 * Cohort / Unit Economics engine.
 * Pure, deterministic. Engine units: decimals for rates; currency in base units.
 *
 * Inputs:
 *  - periods: number of periods (integer)
 *  - acquisitions: number[] length periods, new users/customers per period
 *  - retentionCurve: number[] retention rate by period since acquisition (decimal 0..1), length >= periods
 *    Example: [1.0, 0.9, 0.85, 0.8, ...] where index k is retained fraction in age k
 *  - arpuSeries: number[] length periods, ARPU applied to active units each period (currency/unit)
 *    If arpu evolution is driver-based, precompute and feed here deterministically.
 *  - cacSeries: number[] length periods, CAC paid on new acquisitions in that period (currency)
 *  - grossMargin: decimal (0..1) or number[] of length periods
 *  - discountRate?: decimal per period for LTV present value
 *
 * Outputs:
 *  - activeUnits: number[] active units per period (sum across cohorts applying retention by age)
 *  - revenue: number[] = activeUnits * arpuSeries
 *  - grossProfit: number[] = revenue * grossMargin
 *  - cacSpend: number[] = acquisitions * cacSeries
 *  - contribution: number[] = grossProfit - cacSpend
 *  - ltvCac: { LTV:number, CAC:number, LTVtoCAC:number } based on steady-state window PV with discountRate
 *  - diagnostics: cohortMatrix (period x age), retainedByAge arrays, pvFactors
 */

function ensureLength(arr, n, name) {
  if (!Array.isArray(arr) || arr.length < n) {
    throw new Error(`cohort: ${name} must be array length >= ${n}`);
  }
}

function toArray(val, n, name) {
  if (Array.isArray(val)) {
    ensureLength(val, n, name);
    return val.slice(0, n);
  }
  return Array(n).fill(val ?? 0);
}

/**
 * @typedef {Object} CohortInputs
 * @property {number} periods
 * @property {number[]} acquisitions
 * @property {number[]} retentionCurve
 * @property {number[]} arpuSeries
 * @property {number[]|number} cacSeries
 * @property {number[]|number} grossMargin
 * @property {number} [discountRate]
 */

/**
 * @typedef {Object} CohortOutputs
 * @property {number[]} activeUnits
 * @property {number[]} revenue
 * @property {number[]} grossProfit
 * @property {number[]} cacSpend
 * @property {number[]} contribution
 * @property {{LTV:number, CAC:number, LTVtoCAC:number}} ltvCac
 * @property {{ cohortMatrix:number[][], retainedByAge:number[][], pvFactors:number[] }} diagnostics
 */

export function cohort(inputs) {
  validate(inputs);
  const { periods } = inputs;
  const acquisitions = inputs.acquisitions.slice(0, periods);
  const retention = inputs.retentionCurve; // length >= periods by validate()
  const arpu = inputs.arpuSeries.slice(0, periods);
  const cac = toArray(inputs.cacSeries, periods, 'cacSeries');
  const gm = toArray(inputs.grossMargin, periods, 'grossMargin');
  const r = inputs.discountRate ?? 0;

  // cohortMatrix[p][age] = units from cohort acquired at period (p - age) that are active in period p
  // We'll compute via retainedByAge[cohortStart][age] = acquisitions[cohortStart] * retention[age]
  const retainedByAge = Array(periods).fill(0).map(() => Array(periods).fill(0));
  for (let t0 = 0; t0 < periods; t0++) {
    const cohortSize = acquisitions[t0] || 0;
    for (let age = 0; age < periods - t0; age++) {
      const rate = retention[age] ?? 0;
      retainedByAge[t0][age] = cohortSize * clamp01(rate);
    }
  }

  // Active units per period p: sum cohorts with age = p - t0
  const activeUnits = Array(periods).fill(0);
  for (let p = 0; p < periods; p++) {
    let sum = 0;
    for (let t0 = 0; t0 <= p; t0++) {
      const age = p - t0;
      sum += retainedByAge[t0][age] || 0;
    }
    activeUnits[p] = sum;
  }

  const revenue = activeUnits.map((u, i) => u * (arpu[i] || 0));
  const grossProfit = revenue.map((rev, i) => rev * (gm[i] || 0));
  const cacSpend = acquisitions.map((a, i) => a * (cac[i] || 0));
  const contribution = grossProfit.map((gp, i) => gp - (cacSpend[i] || 0));

  // LTV over a window equal to periods using average unit ARPU and retention profile
  // Define a unit LTV PV: sum_k (retention[k] * ARPU_k * GM_k / (1+r)^k)
  const pvFactors = Array(periods).fill(0).map((_, k) => 1 / Math.pow(1 + r, k));
  let unitLTVpv = 0;
  for (let k = 0; k < periods; k++) {
    unitLTVpv += (retention[k] ?? 0) * (arpu[k] ?? 0) * (gm[k] ?? 0) * pvFactors[k];
  }
  // CAC per acquired unit: average CAC over window weighted by acquisition timing; use current t=0 CAC as proxy
  const unitCAC = cac[0] || 0;
  const LTVtoCAC = unitCAC > 0 ? unitLTVpv / unitCAC : Infinity;

  return {
    activeUnits,
    revenue,
    grossProfit,
    cacSpend,
    contribution,
    ltvCac: { LTV: unitLTVpv, CAC: unitCAC, LTVtoCAC },
    diagnostics: {
      cohortMatrix: buildCohortMatrixFromRetained(retainedByAge, periods),
      retainedByAge,
      pvFactors
    }
  };
}

function buildCohortMatrixFromRetained(retainedByAge, periods) {
  // Return display matrix [period][cohortStart] = retained units in that period from cohortStart
  const matrix = Array(periods).fill(0).map(() => Array(periods).fill(0));
  for (let p = 0; p < periods; p++) {
    for (let t0 = 0; t0 <= p; t0++) {
      const age = p - t0;
      matrix[p][t0] = retainedByAge[t0][age] || 0;
    }
  }
  return matrix;
}

function clamp01(x) {
  if (!isFinite(x)) return 0;
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

function validate(i) {
  if (!i) throw new Error('cohort: inputs required');
  if (!Number.isInteger(i.periods) || i.periods <= 0) throw new Error('cohort: periods must be positive integer');
  ensureLength(i.acquisitions, i.periods, 'acquisitions');
  ensureLength(i.retentionCurve, i.periods, 'retentionCurve');
  ensureLength(i.arpuSeries, i.periods, 'arpuSeries');
}

export default {
  cohort
};
