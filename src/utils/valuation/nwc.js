/**
 * Working Capital schedules engine using DSO/DPO/DIO with optional seasonality.
 * Pure, deterministic. Engine units: decimals; days inputs are absolute days.
 *
 * Inputs:
 *  - periods: number of periods
 *  - revenue: number[] length periods
 *  - cogs: number[] length periods
 *  - purchases: number[] length periods (if omitted, defaults to cogs)
 *  - dso: number[]|number days sales outstanding
 *  - dpo: number[]|number days payables outstanding
 *  - dio: number[]|number days inventory outstanding
 *  - seasonality?: number[] length periods multiplier applied to revenue/COGS before days calc (default 1)
 *
 * Outputs:
 *  - AR, AP, Inventory arrays
 *  - deltaNWC: period change in NWC = (AR + Inventory - AP) delta
 *  - nwc: absolute NWC per period
 */

function toArray(val, n, name) {
  if (Array.isArray(val)) {
    if (val.length < n) throw new Error(`nwc: ${name} must be length >= ${n}`);
    return val.slice(0, n);
  }
  return Array(n).fill(val ?? 0);
}

function clampNonNegative(x) {
  return isFinite(x) && x > 0 ? x : 0;
}

export function computeNWC(inputs) {
  validate(inputs);
  const { periods, revenue, cogs } = inputs;
  const purchases = inputs.purchases ? inputs.purchases.slice(0, periods) : cogs.slice(0, periods);
  const dso = toArray(inputs.dso, periods, 'dso');
  const dpo = toArray(inputs.dpo, periods, 'dpo');
  const dio = toArray(inputs.dio, periods, 'dio');
  const seasonality = inputs.seasonality ? toArray(inputs.seasonality, periods, 'seasonality') : Array(periods).fill(1);

  const AR = Array(periods).fill(0);
  const AP = Array(periods).fill(0);
  const Inventory = Array(periods).fill(0);

  // Use 365-day convention
  for (let i = 0; i < periods; i++) {
    const rev = clampNonNegative(revenue[i]) * (seasonality[i] || 1);
    const c = clampNonNegative(cogs[i]) * (seasonality[i] || 1);
    const purch = clampNonNegative(purchases[i]) * (seasonality[i] || 1);

    AR[i] = (dso[i] / 365) * rev;
    AP[i] = (dpo[i] / 365) * purch;
    Inventory[i] = (dio[i] / 365) * c; // inventory valued off COGS
  }

  const nwc = AR.map((_, i) => AR[i] + Inventory[i] - AP[i]);
  const deltaNWC = nwc.map((v, i) => (i === 0 ? v - 0 : v - nwc[i - 1]));

  return {
    AR,
    AP,
    Inventory,
    nwc,
    deltaNWC
  };
}

function validate(i) {
  if (!i) throw new Error('nwc: inputs required');
  const n = i.periods;
  if (!Number.isInteger(n) || n <= 0) throw new Error('nwc: periods must be positive integer');
  if (!Array.isArray(i.revenue) || i.revenue.length < n) throw new Error('nwc: revenue length mismatch');
  if (!Array.isArray(i.cogs) || i.cogs.length < n) throw new Error('nwc: cogs length mismatch');
  if (i.purchases && (!Array.isArray(i.purchases) || i.purchases.length < n)) throw new Error('nwc: purchases length mismatch');
  // dso/dpo/dio can be array or scalar; validated in toArray
}

export default {
  computeNWC
};
