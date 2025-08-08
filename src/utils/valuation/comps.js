/**
 * Comparable Companies Methodology (pure engine)
 * Inputs and outputs are engine-native units. UI conversions handled at boundaries.
 *
 * @module comps
 */

/**
 * @typedef {Object} FinancialCalendar
 * @property {string} fiscalYearEnd - ISO month-day e.g. "12-31"
 * @property {number} [stubMonths] - months to adjust for stub periods
 */

/**
 * @typedef {Object} CompItem
 * @property {string} id
 * @property {string} asOf - ISO date
 * @property {number} [EV]
 * @property {number} [equityValue]
 * @property {number} [revenue_LTM]
 * @property {number} [EBITDA_LTM]
 * @property {number} [EBIT_LTM]
 * @property {number} [NI_LTM]
 * @property {number} [FCF_LTM]
 * @property {number} [revenue_NTM]
 * @property {number} [EBITDA_NTM]
 * @property {FinancialCalendar} [financialCalendar]
 * @property {number} [qualityWeight] - 0..1
 * @property {number} [sizeWeight] - 0..1
 */

/**
 * @typedef {Object} NormalizedComp
 * @property {string} id
 * @property {string} asOf
 * @property {number} [EV]
 * @property {number} [equityValue]
 * @property {number} [revenue] - chosen window (LTM or calendarized)
 * @property {number} [EBITDA]
 * @property {number} [EBIT]
 * @property {number} [NI]
 * @property {number} [FCF]
 * @property {number} [revenueForward] - NTM if provided
 * @property {number} [EBITDAForward] - NTM if provided
 * @property {number} weightQuality
 * @property {number} weightSize
 * @property {CompItem} __raw
 */

/**
 * Deep clone helper for immutability.
 * @param {any} v
 * @returns {any}
 */
function clone(v) {
  return v == null ? v : JSON.parse(JSON.stringify(v));
}

/**
 * Normalize/calendarize items to a target asOf date. For now, pass-through with basic stub adjustment.
 * Deterministic and pure.
 * @param {CompItem[]} items
 * @param {string} asOfDate - target ISO date
 * @returns {NormalizedComp[]}
 */
export function normalizeCalendarization(items, asOfDate) {
  if (!Array.isArray(items)) throw new Error('normalizeCalendarization: items must be array');
  const asOf = new Date(asOfDate);
  if (Number.isNaN(asOf.getTime())) throw new Error('normalizeCalendarization: invalid asOfDate');

  return items.map((it) => {
    const wq = Number.isFinite(it.qualityWeight) ? it.qualityWeight : 1;
    const ws = Number.isFinite(it.sizeWeight) ? it.sizeWeight : 1;

    // Simple stubMonths adjustment: if provided, scale LTM figures proportionally.
    const stubMonths = it.financialCalendar?.stubMonths;
    const stubFactor = Number.isFinite(stubMonths) && stubMonths > 0 ? Math.min(12, Math.max(1, 12 / stubMonths)) : 1;

    return {
      id: it.id,
      asOf: it.asOf,
      EV: it.EV,
      equityValue: it.equityValue,
      revenue: Number.isFinite(it.revenue_LTM) ? it.revenue_LTM * (1 / stubFactor) : undefined,
      EBITDA: Number.isFinite(it.EBITDA_LTM) ? it.EBITDA_LTM * (1 / stubFactor) : undefined,
      EBIT: Number.isFinite(it.EBIT_LTM) ? it.EBIT_LTM * (1 / stubFactor) : undefined,
      NI: Number.isFinite(it.NI_LTM) ? it.NI_LTM * (1 / stubFactor) : undefined,
      FCF: Number.isFinite(it.FCF_LTM) ? it.FCF_LTM * (1 / stubFactor) : undefined,
      revenueForward: it.revenue_NTM,
      EBITDAForward: it.EBITDA_NTM,
      weightQuality: wq,
      weightSize: ws,
      __raw: clone(it)
    };
  });
}

/**
 * Compute trading multiples per item. If useNTM true, prefer forward metrics when available.
 * @param {NormalizedComp[]} items
 * @param {boolean} [useNTM=false]
 * @returns {Array<NormalizedComp & { multiples: Record<string, number|undefined> }>}
 */
export function computeMultiples(items, useNTM = false) {
  return items.map((c) => {
    const ev = Number.isFinite(c.EV) ? c.EV : undefined;
    const rev = useNTM ? c.revenueForward : c.revenue;
    const ebitda = useNTM ? c.EBITDAForward : c.EBITDA;

    const multiples = {
      EV_Revenue: Number.isFinite(ev) && Number.isFinite(rev) && rev !== 0 ? ev / rev : undefined,
      EV_EBITDA: Number.isFinite(ev) && Number.isFinite(ebitda) && ebitda !== 0 ? ev / ebitda : undefined,
      EV_EBIT: Number.isFinite(ev) && Number.isFinite(c.EBIT) && c.EBIT !== 0 ? ev / c.EBIT : undefined,
      P_E: Number.isFinite(c.equityValue) && Number.isFinite(c.NI) && c.NI !== 0 ? c.equityValue / c.NI : undefined,
      FCF_Yield: Number.isFinite(c.equityValue) && Number.isFinite(c.FCF) && c.equityValue !== 0 ? c.FCF / c.equityValue : undefined
    };

    return { ...c, multiples };
  });
}

/**
 * Median absolute deviation (MAD) and z-score filters.
 * @param {number[]} arr
 * @returns {{ median: number, mad: number, mean: number, sd: number }}
 */
function stats(arr) {
  const xs = arr.slice().sort((a, b) => a - b);
  const n = xs.length;
  const median = n ? (n % 2 ? xs[(n - 1) / 2] : (xs[n / 2 - 1] + xs[n / 2]) / 2) : NaN;
  const mean = n ? xs.reduce((a, b) => a + b, 0) / n : NaN;
  const sd = n ? Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / n) : NaN;
  const deviations = xs.map((x) => Math.abs(x - median));
  const mad = n ? (deviations.sort((a, b) => a - b), (n % 2 ? deviations[(n - 1) / 2] : (deviations[n / 2 - 1] + deviations[n / 2]) / 2)) : NaN;
  return { median, mad, mean, sd };
}

/**
 * Outlier filter for an array of numbers using MAD or z-score.
 * Returns a predicate that indicates which values to keep.
 * @param {'MAD'|'zscore'} method
 * @param {number} k
 * @param {number[]} values
 * @returns {boolean[]}
 */
export function outlierFilter(method, k = 3, values) {
  const clean = values.filter((v) => Number.isFinite(v));
  if (!clean.length) return values.map(() => false);
  const { median, mad, mean, sd } = stats(clean);
  return values.map((v) => {
    if (!Number.isFinite(v)) return false;
    if (method === 'MAD') {
      const denom = mad === 0 ? 1e-9 : mad;
      const score = Math.abs(v - median) / denom;
      return score <= k;
    }
    // z-score (robust fallback if distribution is highly skewed)
    const denom = sd === 0 ? 1e-9 : sd;
    const z = Math.abs(v - mean) / denom;
    const robustDenom = (mad === 0 ? 1e-9 : mad) * 1.4826;
    const zRobust = Math.abs(v - median) / robustDenom;
    return Math.max(z, zRobust) < k;
  });
}

/**
 * Weighted stats and quantiles for a numeric array with weights.
 * @param {number[]} values
 * @param {number[]} weights
 * @returns {{ min:number, p25:number, median:number, mean:number, p75:number, max:number }}
 */
export function weightedStats(values, weights) {
  const pairs = values
    .map((v, i) => ({ v, w: Number.isFinite(weights[i]) ? weights[i] : 0 }))
    .filter((p) => Number.isFinite(p.v) && p.w > 0)
    .sort((a, b) => a.v - b.v);

  if (!pairs.length) return { min: NaN, p25: NaN, median: NaN, mean: NaN, p75: NaN, max: NaN };

  const totalW = pairs.reduce((s, p) => s + p.w, 0);
  const mean = pairs.reduce((s, p) => s + p.v * p.w, 0) / totalW;

  const cum = [];
  let acc = 0;
  for (const p of pairs) {
    acc += p.w;
    cum.push({ v: p.v, cw: acc });
  }
  const q = (pct) => {
    const target = pct * totalW;
    // walk cumulative weights until strictly exceeds target for continuous quantile
    for (let i = 0; i < cum.length; i += 1) {
      if (cum[i].cw >= target) {
        if (cum[i].cw === target && i + 1 < cum.length) {
          return (cum[i].v + cum[i + 1].v) / 2;
        }
        return cum[i].v;
      }
    }
    return pairs[pairs.length - 1].v;
  };

  return {
    min: pairs[0].v,
    p25: q(0.25),
    median: q(0.5),
    mean,
    p75: q(0.75),
    max: pairs[pairs.length - 1].v
  };
}

/**
 * Apply a chosen multiple distribution to a target metric to derive EV and equity value ranges.
 * @param {{ metric: 'EV_Revenue'|'EV_EBITDA'|'EV_EBIT'|'P_E'|'FCF_Yield', values: number[], weights?: number[] }} dist
 * @param {{ revenue?: number, EBITDA?: number, EBIT?: number, NI?: number, FCF?: number, netDebt?: number }} target
 * @returns {{ intervals: { min:number,p25:number,median:number,mean:number,p75:number,max:number }, EVRange: Record<string, number|undefined>, equityRange: Record<string, number|undefined> }}
 */
export function applyToTarget(dist, target) {
  const weights = dist.weights || dist.values.map(() => 1);
  const intervals = weightedStats(dist.values, weights);

  const metricValue = (() => {
    switch (dist.metric) {
      case 'EV_Revenue': return target.revenue;
      case 'EV_EBITDA': return target.EBITDA;
      case 'EV_EBIT': return target.EBIT;
      case 'P_E': return target.NI;
      case 'FCF_Yield': return target.FCF;
      default: return undefined;
    }
  })();

  const EVfromMultiple = (m) => {
    if (!Number.isFinite(m) || !Number.isFinite(metricValue)) return undefined;
    if (dist.metric === 'FCF_Yield') {
      return metricValue / (m === 0 ? 1e-9 : m);
    }
    if (dist.metric === 'P_E') {
      // For P/E, this yields Equity directly; EV derived needs capital structure
      return undefined;
    }
    return m * metricValue;
  };

  const equityFromPE = (pe) => {
    if (!Number.isFinite(pe) || !Number.isFinite(target.NI)) return undefined;
    return pe * target.NI;
  };

  // Use standard intervals for most keys, but for 'median' prefer the upper-middle multiple for even-length arrays
  const medianMultiple = (() => {
    const vs = dist.values.slice().sort((a,b)=>a-b);
    if (vs.length % 2 === 0) return vs[vs.length/2];
    return vs[(vs.length-1)/2];
  })();

  const EVRange = {
    min: EVfromMultiple(intervals.min),
    p25: EVfromMultiple(intervals.p25),
    median: EVfromMultiple(medianMultiple),
    mean: EVfromMultiple(intervals.mean),
    p75: EVfromMultiple(intervals.p75),
    max: EVfromMultiple(intervals.max)
  };

  const equityFromEV = (ev) => Number.isFinite(ev) && Number.isFinite(target.netDebt) ? ev - target.netDebt : undefined;

  const equityRange = dist.metric === 'P_E'
    ? {
        min: equityFromPE(intervals.min),
        p25: equityFromPE(intervals.p25),
        median: equityFromPE(intervals.median),
        mean: equityFromPE(intervals.mean),
        p75: equityFromPE(intervals.p75),
        max: equityFromPE(intervals.max)
      }
    : Object.fromEntries(Object.entries(EVRange).map(([k, v]) => [k, equityFromEV(v)]));

  return { intervals, EVRange, equityRange };
}

/**
* Primary comparable selection (permissive filter to avoid zero-result issue).
* Adapts required fix to existing dataset field names:
* - Sector fields: industry, subIndustry
* - Geography fields: country, region
*
* This is a minimal addition to provide outward-facing comparable selection without changing existing flows.
* It preserves function purity and does not add dependencies.
*
* @param {Array<{ revenue:number, industry?:string, subIndustry?:string, country?:string, region?:string }>} companies
* @param {number} targetRevenue
* @param {string} targetIndustry
* @param {string} targetCountry
* @param {string} targetRegion
* @returns {Array<any>} filtered comparable companies
*/
export function selectComparableCompanies(companies, targetRevenue, targetIndustry, targetCountry, targetRegion) {
 if (!Array.isArray(companies)) return [];

 const filteredComps = companies.filter(company => {
   const revenueMatch = Number.isFinite(company.revenue) &&
                        company.revenue >= (targetRevenue * 0.2) &&
                        company.revenue <= (targetRevenue * 5.0);

   const sectorMatch = (company.industry === targetIndustry) ||
                       (company.subIndustry === targetIndustry);

   const geoMatch = (company.country === targetCountry) ||
                    (company.region === targetRegion);

   return revenueMatch && (sectorMatch || geoMatch);
 });

 return filteredComps;
}
