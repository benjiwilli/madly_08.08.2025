/**
 * Central policy module for rounding, precision, currency scaling, and date conventions.
 * JavaScript with JSDoc for strong editor/tooling support without TypeScript build changes.
 */

const DEFAULT_POLICY = {
  precision: {
    display: 2,
    internal: 8
  },
  roundingMode: "HALF_UP", // HALF_UP | FLOOR | CEIL
  currencyScale: "M", // K | M | MM (alias of M) | B | 1 for no scaling
  date: {
    midYearConvention: true
  },
  errors: {
    throwOnInvalid: true
  }
};

/** @typedef {"K"|"M"|"MM"|"B"|1} CurrencyScale */

/**
 * Normalize currency scale to numeric divisor and canonical label.
 * @param {CurrencyScale} scale
 * @returns {{divisor:number,label:string}}
 */
export function normalizeScale(scale) {
  if (scale === 1) return { divisor: 1, label: "" };
  const key = String(scale).toUpperCase();
  switch (key) {
    case "K":
      return { divisor: 1_000, label: "K" };
    case "M":
    case "MM":
      return { divisor: 1_000_000, label: "M" };
    case "B":
      return { divisor: 1_000_000_000, label: "B" };
    default:
      return { divisor: 1, label: "" };
  }
}

/**
 * Round a number with specified precision and mode.
 * @param {number} value
 * @param {number} decimals
 * @param {"HALF_UP"|"FLOOR"|"CEIL"} mode
 */
export function round(value, decimals = DEFAULT_POLICY.precision.display, mode = DEFAULT_POLICY.roundingMode) {
  if (!isFinite(value)) return value;
  const factor = Math.pow(10, decimals);
  const scaled = value * factor;
  let rounded;
  switch (mode) {
    case "FLOOR":
      rounded = Math.floor(scaled);
      break;
    case "CEIL":
      rounded = Math.ceil(scaled);
      break;
    case "HALF_UP":
    default:
      rounded = Math.round(scaled);
  }
  return rounded / factor;
}

/**
 * Format currency according to policy scale and precision.
 * @param {number} value - raw currency value (unscaled)
 * @param {CurrencyScale} scale
 * @param {number} decimals
 * @param {"HALF_UP"|"FLOOR"|"CEIL"} mode
 * @returns {{value:number,label:string}}
 */
export function formatCurrency(value, scale = DEFAULT_POLICY.currencyScale, decimals = DEFAULT_POLICY.precision.display, mode = DEFAULT_POLICY.roundingMode) {
  const { divisor, label } = normalizeScale(scale);
  return { value: round(value / divisor, decimals, mode), label };
}

/**
 * Merge a partial policy with defaults.
 * @param {Partial<typeof DEFAULT_POLICY>} override
 */
export function makePolicy(override = {}) {
  return {
    ...DEFAULT_POLICY,
    ...override,
    precision: { ...DEFAULT_POLICY.precision, ...(override.precision || {}) },
    date: { ...DEFAULT_POLICY.date, ...(override.date || {}) },
    errors: { ...DEFAULT_POLICY.errors, ...(override.errors || {}) }
  };
}

export const policy = DEFAULT_POLICY;

export default {
  policy,
  makePolicy,
  round,
  formatCurrency,
  normalizeScale
};
