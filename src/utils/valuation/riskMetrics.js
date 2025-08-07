/**
 * Risk Metrics (pure, deterministic)
 * - Percentile
 * - Value at Risk (VaR) and Expected Shortfall (ES/CVaR)
 * - Coefficient of Variation
 * - Loss Probability (vs threshold)
 * - Downside Deviation (semi-variance)
 *
 * Engine-native numbers. No randomness.
 */

/**
 * Clean numeric array.
 * @param {any[]} xs
 * @returns {number[]}
 */
function clean(xs) {
  return (xs || []).map(Number).filter(Number.isFinite);
}

/**
 * Deterministic percentile with nearest-rank interpolation.
 * @param {number[]} xs
 * @param {number} pct (0..1)
 */
export function percentile(xs, pct) {
  const arr = clean(xs).sort((a, b) => a - b);
  if (!arr.length) return NaN;
  const p = Math.max(0, Math.min(1, pct));
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor((arr.length - 1) * p)));
  return arr[idx];
}

/**
 * VaR at confidence alpha (e.g., 0.95). Interpreted as the loss threshold not exceeded with prob alpha.
 * If data are PnL (positive = gain), VaR is negative number at lower tail (quantile at 1-alpha).
 * @param {number[]} pnl
 * @param {number} alpha
 * @returns {number}
 */
export function valueAtRisk(pnl, alpha = 0.95) {
  const arr = clean(pnl).sort((a, b) => a - b);
  if (!arr.length) return NaN;
  const q = 1 - Math.max(0, Math.min(1, alpha));
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor((arr.length - 1) * q)));
  return arr[idx];
}

/**
 * Expected Shortfall (Conditional VaR): mean of outcomes at or below VaR threshold.
 * @param {number[]} pnl
 * @param {number} alpha
 * @returns {number}
 */
export function expectedShortfall(pnl, alpha = 0.95) {
  const arr = clean(pnl).sort((a, b) => a - b);
  if (!arr.length) return NaN;
  const varLevel = valueAtRisk(arr, alpha);
  const tail = arr.filter((x) => x <= varLevel);
  if (!tail.length) return varLevel;
  const m = tail.reduce((s, x) => s + x, 0) / tail.length;
  return m;
}

/**
 * Coefficient of Variation = std / mean.
 * @param {number[]} xs
 * @returns {number}
 */
export function coeffOfVariation(xs) {
  const arr = clean(xs);
  if (!arr.length) return NaN;
  const mean = arr.reduce((s, x) => s + x, 0) / arr.length;
  if (mean === 0) return NaN;
  const var_ = arr.reduce((s, x) => s + (x - mean) ** 2, 0) / arr.length;
  const sd = Math.sqrt(var_);
  return sd / mean;
}

/**
 * Loss probability vs threshold (default 0).
 * @param {number[]} xs
 * @param {number} threshold
 * @returns {number} probability in [0,1]
 */
export function lossProbability(xs, threshold = 0) {
  const arr = clean(xs);
  if (!arr.length) return NaN;
  const count = arr.filter((x) => x <= threshold).length;
  return count / arr.length;
}

/**
 * Downside deviation (semi-standard deviation) w.r.t. threshold.
 * sqrt( mean( max(0, threshold - x)^2 ) )
 * @param {number[]} xs
 * @param {number} threshold
 * @returns {number}
 */
export function downsideDeviation(xs, threshold = 0) {
  const arr = clean(xs);
  if (!arr.length) return NaN;
  const semivar = arr.reduce((s, x) => {
    const d = Math.max(0, threshold - x);
    return s + d * d;
  }, 0) / arr.length;
  return Math.sqrt(semivar);
}

export default {
  percentile,
  valueAtRisk,
  expectedShortfall,
  coeffOfVariation,
  lossProbability,
  downsideDeviation
};
