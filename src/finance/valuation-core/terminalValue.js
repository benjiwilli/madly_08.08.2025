/**
 * Terminal value methods: Gordon Growth and Exit Multiple.
 * Includes consistency checks and policy-driven rounding.
 */

import { round, makePolicy } from "./policy.js";

/**
 * @typedef {Object} TVPolicy
 * @property {number} [gordonMaxG=0.05] - Upper bound for perpetual growth as a safety check
 * @property {number} [gordonMinSpread=0.005] - Minimum (wacc - g) spread to avoid explosive TVs
 */

/**
 * Validate numeric field.
 * @param {string} name
 * @param {any} v
 * @param {(v:number)=>boolean} [predicate]
 */
function assertNumber(name, v, predicate) {
  if (typeof v !== "number" || !isFinite(v)) {
    throw new Error(`TerminalValue: ${name} must be a finite number. Got: ${v}`);
  }
  if (predicate && !predicate(v)) {
    throw new Error(`TerminalValue: ${name} failed validation. Got: ${v}`);
  }
}

/**
 * Gordon Growth terminal value:
 * TV = FCF_{N+1} / (WACC - g)
 * @param {Object} inputs
 * @param {number} inputs.fcfN1 - Free cash flow in the year after projection period
 * @param {number} inputs.wacc - Discount rate (decimal)
 * @param {number} inputs.g - Perpetual growth rate (decimal)
 * @param {ReturnType<typeof makePolicy> & TVPolicy} [inputs.policy]
 * @returns {{ tv:number, method:"gordon", warnings:string[] }}
 */
export function gordonGrowthTV({ fcfN1, wacc, g, policy }) {
  const p = {
    ...makePolicy(policy),
    gordonMaxG: policy?.gordonMaxG ?? 0.05,
    gordonMinSpread: policy?.gordonMinSpread ?? 0.005
  };

  assertNumber("fcfN1", fcfN1);
  assertNumber("wacc", wacc, (x) => x > 0);
  assertNumber("g", g);

  const warnings = [];
  if (g >= wacc) {
    warnings.push("Perpetual growth g >= WACC; TV undefined or explosive.");
  }
  if (g > p.gordonMaxG) {
    warnings.push(`Perpetual growth g (${g}) exceeds policy maximum (${p.gordonMaxG}).`);
  }
  const spread = wacc - g;
  if (spread < p.gordonMinSpread) {
    warnings.push(`WACC - g spread (${spread}) below policy minimum (${p.gordonMinSpread}).`);
  }

  const tvRaw = fcfN1 / spread;
  const tv = round(tvRaw, p.precision.internal);

  return { tv, method: "gordon", warnings };
}

/**
 * Exit Multiple terminal value:
 * TV = metric_N * multiple
 * Typically metric_N is EBITDA_N or Revenue_N, etc.
 * @param {Object} inputs
 * @param {number} inputs.metricN - Final year metric used for exit valuation
 * @param {number} inputs.multiple - Exit multiple (e.g., EV/EBITDA)
 * @param {ReturnType<typeof makePolicy>} [inputs.policy]
 * @returns {{ tv:number, method:"exitMultiple", warnings:string[] }}
 */
export function exitMultipleTV({ metricN, multiple, policy }) {
  const p = makePolicy(policy);
  assertNumber("metricN", metricN);
  assertNumber("multiple", multiple, (m) => m >= 0);

  const warnings = [];
  if (multiple === 0) {
    warnings.push("Exit multiple is zero; terminal value will be zero.");
  }

  const tvRaw = metricN * multiple;
  const tv = round(tvRaw, p.precision.internal);

  return { tv, method: "exitMultiple", warnings };
}

/**
 * Sanity check comparing two methods for consistency.
 * Returns the percent difference and any warnings.
 * @param {{gordon:number, exitMultiple:number}} values
 * @param {number} [tolerance=0.25] - acceptable relative difference (25% default)
 * @returns {{relDiff:number, withinTolerance:boolean}}
 */
export function checkConsistency(values, tolerance = 0.25) {
  const { gordon, exitMultiple } = values;
  assertNumber("gordon", gordon);
  assertNumber("exitMultiple", exitMultiple);

  const avg = (Math.abs(gordon) + Math.abs(exitMultiple)) / 2 || 1;
  const relDiff = Math.abs(gordon - exitMultiple) / avg;
  return { relDiff, withinTolerance: relDiff <= tolerance };
}

export default {
  gordonGrowthTV,
  exitMultipleTV,
  checkConsistency
};
