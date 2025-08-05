/**
 * kpiEngine.js
 * Computes derived KPIs for deals based on scenario assumptions.
 * Non-destructive: returns a new array of enriched deal objects.
 *
 * Scenario:
 *  - currency: 'USD' | 'CAD' | 'EUR'
 *  - timeframe: 'TTM' | 'FY' | 'L3Y'
 *  - riskTier: 'low' | 'medium' | 'high'
 *  - discountRate: number (percentage, e.g., 20)
 *  - normalization: boolean (per-location normalization)
 */

// Simple FX rates (placeholder). In production, fetch from marketDataService or config.
const FX = {
  USD: 1,
  CAD: 0.74,
  EUR: 1.08
};

// Risk tier multipliers (placeholder logic)
const RISK_TIER = {
  low: 0.95,
  medium: 1.0,
  high: 1.1
};

function normalizeCurrency(value, currency) {
  const rate = FX[currency] ?? 1;
  // Convert from USD base -> target currency
  return value * rate;
}

function applyTimeframe(deal, timeframe) {
  // Placeholder scaling logic, replace with real historical model when available.
  if (timeframe === "TTM") return 1;
  if (timeframe === "FY") return 1.02; // assume slight growth vs TTM
  if (timeframe === "L3Y") return 0.95; // average lower than most recent
  return 1;
}

function riskAdjust(value, riskTier) {
  const mult = RISK_TIER[riskTier] ?? 1.0;
  return value * mult;
}

function discountAdjustRate(rate, discountRatePct) {
  // Adjust IRR-like rates by discount rate placeholder
  const dr = (discountRatePct ?? 0) / 100;
  const adjusted = rate - dr * 0.2; // dampening factor
  return Math.max(adjusted, 0);
}

function perLocation(value, locationCount, enabled) {
  if (!enabled) return value;
  const denom = locationCount || 1;
  return value / denom;
}

/**
 * computeKPIs
 * @param {Array<object>} deals
 * @param {object} scenario
 * @returns {Array<object>} enriched deals with kpi fields:
 *   - kpiEnterpriseValue, kpiTtmEbitda, kpiEvEbitda, kpiProjectedIrr,
 *     kpiRevenueGrowth, kpiEbitdaMargin, kpiAvgRevPerPatient
 */
export function computeKPIs(deals = [], scenario = {}) {
  const {
    currency = "USD",
    timeframe = "TTM",
    riskTier = "medium",
    discountRate = 20,
    normalization = false
  } = scenario;

  const tfScale = (deal) => applyTimeframe(deal, timeframe);

  return (deals || []).map((deal) => {
    const scale = tfScale(deal);

    // Base values
    const ev = Number(deal.enterpriseValue || 0) * scale;
    const ebitda = Number(deal.ttmEbitda || 0) * scale;
    const revenue = Number(deal.ttmRevenue || 0) * scale;
    const irr = Number(deal.projectedIrr || 0);
    const growth = Number(deal.revenueGrowth || 0) * scale;
    const ebitdaMargin = Number(deal.ebitdaMargin || (revenue ? ebitda / revenue : 0));
    const arp = Number(deal.avgRevenuePerPatient || 0) * scale;

    // Currency normalization
    const evFx = normalizeCurrency(ev, currency);
    const ebitdaFx = normalizeCurrency(ebitda, currency);
    const revenueFx = normalizeCurrency(revenue, currency);
    const arpFx = normalizeCurrency(arp, currency);

    // Per-location normalization
    const evNorm = perLocation(evFx, deal.locationCount, normalization);
    const ebitdaNorm = perLocation(ebitdaFx, deal.locationCount, normalization);
    const revenueNorm = perLocation(revenueFx, deal.locationCount, normalization);
    const arpNorm = perLocation(arpFx, deal.locationCount, normalization);

    // Multiples and ratios
    const evEbitda = ebitdaFx > 0 ? evFx / ebitdaFx : (deal.evEbitdaMultiple || 0);

    // Risk and discount adjustments (placeholder models)
    const irrAdj = discountAdjustRate(riskAdjust(irr, riskTier), discountRate);
    const growthAdj = riskAdjust(growth, riskTier);

    return {
      ...deal,
      kpiCurrency: currency,
      // Value KPIs (already scaled/converted)
      kpiEnterpriseValue: evNorm,
      kpiTtmEbitda: ebitdaNorm,
      kpiTtmRevenue: revenueNorm,
      kpiAvgRevPerPatient: arpNorm,
      // Ratios
      kpiEvEbitda: evEbitda,
      kpiEbitdaMargin: ebitdaMargin,
      kpiRevenueGrowth: growthAdj,
      // Return metric
      kpiProjectedIrr: irrAdj
    };
  });
}
