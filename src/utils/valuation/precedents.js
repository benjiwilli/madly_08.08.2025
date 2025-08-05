/**
 * Precedent Transactions Methodology (pure engine)
 * Inputs/outputs in engine-native units. UI conversions at boundaries.
 *
 * @module precedents
 */

/**
 * @typedef {Object} PrecedentTx
 * @property {string} id
 * @property {string} announceDate - ISO date
 * @property {number} EV
 * @property {number} [revenue_LTM]
 * @property {number} [EBITDA_LTM]
 * @property {number} [premiumToClose] - decimal (e.g., 0.3 = 30%)
 * @property {number} [synergiesPct] - decimal of target LTM EBITDA expected as synergy
 * @property {string} [targetSector]
 * @property {boolean} [control] - whether control premium applies
 */

/**
 * @typedef {Object} TxWithMultiples
 * @property {PrecedentTx} __raw
 * @property {Record<string, number|undefined>} multiples
 */

/**
 * Compute implied transaction multiples for each precedent.
 * @param {PrecedentTx[]} transactions
 * @returns {TxWithMultiples[]}
 */
export function impliedMultiples(transactions) {
  if (!Array.isArray(transactions)) throw new Error('impliedMultiples: transactions must be array');
  return transactions.map((t) => {
    const ev = Number.isFinite(t.EV) ? t.EV : undefined;
    const rev = Number.isFinite(t.revenue_LTM) ? t.revenue_LTM : undefined;
    const ebitda = Number.isFinite(t.EBITDA_LTM) ? t.EBITDA_LTM : undefined;

    const multiples = {
      EV_Revenue: Number.isFinite(ev) && Number.isFinite(rev) && rev !== 0 ? ev / rev : undefined,
      EV_EBITDA: Number.isFinite(ev) && Number.isFinite(ebitda) && ebitda !== 0 ? ev / ebitda : undefined
    };
    return { __raw: { ...t }, multiples };
  });
}

/**
 * Compute control premium statistics (basic descriptive stats) from premiumToClose.
 * @param {PrecedentTx[]} transactions
 * @returns {{ count:number, mean:number, median:number, p25:number, p75:number, min:number, max:number }}
 */
export function controlPremiumStats(transactions) {
  const values = transactions.map((t) => t.premiumToClose).filter((v) => Number.isFinite(v));
  const xs = values.slice().sort((a, b) => a - b);
  const n = xs.length;
  if (!n) return { count: 0, mean: NaN, median: NaN, p25: NaN, p75: NaN, min: NaN, max: NaN };
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const median = n % 2 ? xs[(n - 1) / 2] : (xs[n / 2 - 1] + xs[n / 2]) / 2;
  const p = (pct) => {
    const idx = Math.max(0, Math.min(n - 1, Math.floor((n - 1) * pct)));
    return xs[idx];
  };
  return { count: n, mean, median, p25: p(0.25), p75: p(0.75), min: xs[0], max: xs[n - 1] };
}

/**
 * Apply synergy adjustments: reduce EV/EBITDA multiple by synergy uplift on EBITDA.
 * For each transaction, if synergiesPct is provided, adjust EBITDA denominator: EBITDA*(1+synergiesPct).
 * @param {TxWithMultiples[]} txs
 * @returns {TxWithMultiples[]}
 */
export function synergyAdjustedMultiples(txs) {
  return txs.map((row) => {
    const t = row.__raw;
    const ev = Number.isFinite(t.EV) ? t.EV : undefined;
    const ebitda = Number.isFinite(t.EBITDA_LTM) ? t.EBITDA_LTM : undefined;
    const sy = Number.isFinite(t.synergiesPct) ? t.synergiesPct : 0;
    const adjEBITDA = Number.isFinite(ebitda) ? ebitda * (1 + sy) : undefined;

    const multiples = {
      ...row.multiples,
      EV_EBITDA_adj: Number.isFinite(ev) && Number.isFinite(adjEBITDA) && adjEBITDA !== 0 ? ev / adjEBITDA : undefined
    };
    return { __raw: { ...t }, multiples };
  });
}

/**
 * Weighted blend of comps and precedents to produce a valuation range for a target metric.
 * - compsDist: output of comps.applyToTarget(...).intervals and mapping functions
 * - precedentsMultiples: array of EV/EBITDA or EV/Revenue numbers to build a distribution
 * @param {{ comps: { metric: 'EV_Revenue'|'EV_EBITDA', values: number[], weights?: number[] }, precedents: { values: number[], weights?: number[] }, weights: { comps:number, precedents:number } }} input
 * @param {{ revenue?: number, EBITDA?: number, netDebt?: number }} target
 * @returns {{ blended: { min:number,p25:number,median:number,mean:number,p75:number,max:number }, details: { compsIntervals:any, precedentsIntervals:any } }}
 */
export function blendedValuation(input, target) {
  const wC = input.weights?.comps ?? 0.5;
  const wP = input.weights?.precedents ?? 0.5;
  const sumW = wC + wP || 1;
  const wc = wC / sumW;
  const wp = wP / sumW;

  // Build intervals for comps using the comps metric values
  const compsVals = input.comps.values.filter((v) => Number.isFinite(v));
  const compsWeights = input.comps.weights || compsVals.map(() => 1);
  const compsIntervals = weightedIntervals(compsVals, compsWeights);

  // For precedents, treat provided values as multiples on the same metric
  const precVals = input.precedents.values.filter((v) => Number.isFinite(v));
  const precWeights = input.precedents.weights || precVals.map(() => 1);
  const precedentsIntervals = weightedIntervals(precVals, precWeights);

  // Map intervals to EV based on metric
  const metricValue = input.comps.metric === 'EV_Revenue' ? target.revenue : target.EBITDA;
  const mapToEV = (ints) => mapIntervalsToEV(ints, input.comps.metric, metricValue);

  const compsEV = mapToEV(compsIntervals);
  const precEV = mapToEV(precedentsIntervals);

  const blend = (a, b) => Number.isFinite(a) && Number.isFinite(b) ? wc * a + wp * b : (Number.isFinite(a) ? a : (Number.isFinite(b) ? b : NaN));
  const blendedEV = {
    min: blend(compsEV.min, precEV.min),
    p25: blend(compsEV.p25, precEV.p25),
    median: blend(compsEV.median, precEV.median),
    mean: blend(compsEV.mean, precEV.mean),
    p75: blend(compsEV.p75, precEV.p75),
    max: blend(compsEV.max, precEV.max)
  };

  // Convert to equity using netDebt if provided
  const equityFromEV = (ev) => Number.isFinite(ev) && Number.isFinite(target.netDebt) ? ev - target.netDebt : NaN;
  const blendedEquity = Object.fromEntries(Object.entries(blendedEV).map(([k, v]) => [k, equityFromEV(v)]));

  return { blended: { ...blendedEV, equity: blendedEquity }, details: { compsIntervals, precedentsIntervals } };
}

/**
 * Weighted descriptive interval builder.
 * @param {number[]} values
 * @param {number[]} weights
 * @returns {{ min:number,p25:number,median:number,mean:number,p75:number,max:number }}
 */
function weightedIntervals(values, weights) {
  const pairs = values.map((v, i) => ({ v, w: Number.isFinite(weights[i]) ? weights[i] : 0 })).filter(p => Number.isFinite(p.v) && p.w > 0).sort((a, b) => a.v - b.v);
  if (!pairs.length) return { min: NaN, p25: NaN, median: NaN, mean: NaN, p75: NaN, max: NaN };
  const totalW = pairs.reduce((s, p) => s + p.w, 0);
  const mean = pairs.reduce((s, p) => s + p.v * p.w, 0) / totalW;
  let acc = 0;
  const cum = pairs.map(p => (acc += p.w, { v: p.v, cw: acc }));
  const q = (pct) => {
    const target = pct * totalW;
    const found = cum.find(c => c.cw >= target);
    return found ? found.v : pairs[pairs.length - 1].v;
  };
  return { min: pairs[0].v, p25: q(0.25), median: q(0.5), mean, p75: q(0.75), max: pairs[pairs.length - 1].v };
}

/**
 * Map multiple intervals to EV intervals given metric value.
 * @param {{min:number,p25:number,median:number,mean:number,p75:number,max:number}} ints
 * @param {'EV_Revenue'|'EV_EBITDA'} metric
 * @param {number|undefined} metricValue
 * @returns {{min:number,p25:number,median:number,mean:number,p75:number,max:number}}
 */
function mapIntervalsToEV(ints, metric, metricValue) {
  const scale = (m) => {
    if (!Number.isFinite(m) || !Number.isFinite(metricValue)) return NaN;
    return m * metricValue;
  };
  if (metric === 'EV_Revenue' || metric === 'EV_EBITDA') {
    return {
      min: scale(ints.min),
      p25: scale(ints.p25),
      median: scale(ints.median),
      mean: scale(ints.mean),
      p75: scale(ints.p75),
      max: scale(ints.max)
    };
  }
  return { min: NaN, p25: NaN, median: NaN, mean: NaN, p75: NaN, max: NaN };
}

export const _internal = { weightedIntervals, mapIntervalsToEV };
