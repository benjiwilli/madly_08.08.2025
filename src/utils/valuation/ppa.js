/**
 * Purchase Price Allocation (PPA) engine.
 * Pure, deterministic, unit-consistent (decimals in engine; UI converts via units.js).
 *
 * Inputs (decimals, currency units):
 *  - purchasePrice: total consideration for equity (or EV if specified with net debt adjustments externally)
 *  - netAssetsFairValue: Fair value of identifiable net assets acquired (assets - liabilities) excluding intangibles recognized here
 *  - intangibles: array of identifiable intangible classes with fair values and amort periods
 *  - deferredTaxRate: decimal tax rate used to compute DTAs/DTLs arising from fair value step-ups and intangibles
 *  - periods: number of periods to compute amort schedules
 *
 * Outputs:
 *  - goodwill
 *  - intangibles detail and amortization schedules
 *  - DTA/DTL impacts due to finite-lived identifiable intangibles
 *  - Integration hooks: amortization array to be consumed by merger engine
 */

/**
 * @typedef {Object} IntangibleClass
 * @property {string} name
 * @property {number} fairValue
 * @property {number} amortYears   - 0 for indefinite-lived (no amort)
 */

/**
 * @typedef {Object} PPAInputs
 * @property {number} purchasePrice
 * @property {number} netAssetsFairValue
 * @property {IntangibleClass[]} intangibles
 * @property {number} deferredTaxRate
 * @property {number} periods
 */

/**
 * @typedef {Object} PPAOutputs
 * @property {number} goodwill
 * @property {{ name:string, fairValue:number, amortYears:number, amortSchedule:number[], dtlSchedule:number[] }[]} intangibleSchedules
 * @property {number[]} totalAmortization
 * @property {number[]} totalDTLDelta
 * @property {{ purchasePrice:number, netAssetsFairValue:number, identifiableIntangibles:number, goodwill:number }} bridge
 */

export function ppa(inputs) {
  validate(inputs);
  const { purchasePrice, netAssetsFairValue, intangibles, deferredTaxRate, periods } = inputs;

  // Sum identifiable intangibles FV
  const identifiableFV = intangibles.reduce((s, itg) => s + (itg.fairValue || 0), 0);

  // Goodwill as residual
  const goodwill = Math.max(0, purchasePrice - (netAssetsFairValue + identifiableFV));

  // Build amortization schedules
  const intangibleSchedules = intangibles.map((itg) => {
    const fv = itg.fairValue || 0;
    const years = itg.amortYears || 0;
    const amort = Array(periods).fill(0);
    const dtl = Array(periods).fill(0);

    if (years > 0) {
      const annual = fv / years; // straight-line
      for (let i = 0; i < Math.min(periods, years); i++) {
        amort[i] = annual;
        dtl[i] = annual * (deferredTaxRate || 0);
      }
    }
    return {
      name: itg.name || 'Intangible',
      fairValue: fv,
      amortYears: years,
      amortSchedule: amort,
      dtlSchedule: dtl
    };
  });

  const totalAmortization = sumArrays(intangibleSchedules.map((s) => s.amortSchedule));
  const totalDTLDelta = sumArrays(intangibleSchedules.map((s) => s.dtlSchedule));

  return {
    goodwill,
    intangibleSchedules,
    totalAmortization,
    totalDTLDelta,
    bridge: {
      purchasePrice,
      netAssetsFairValue,
      identifiableIntangibles: identifiableFV,
      goodwill
    }
  };
}

// --------------- Helpers ---------------

function validate(i) {
  if (!i) throw new Error('ppa: inputs required');
  if (!isFinite(i.purchasePrice)) throw new Error('ppa: purchasePrice required');
  if (!isFinite(i.netAssetsFairValue)) throw new Error('ppa: netAssetsFairValue required');
  if (!Array.isArray(i.intangibles)) throw new Error('ppa: intangibles must be array');
  if (!Number.isInteger(i.periods) || i.periods <= 0) throw new Error('ppa: periods must be positive integer');
}

function sumArrays(arrs) {
  if (!arrs.length) return [];
  const n = arrs[0].length;
  const out = Array(n).fill(0);
  for (const a of arrs) {
    for (let i = 0; i < n; i++) out[i] += a[i] || 0;
  }
  return out;
}

export default {
  ppa
};
