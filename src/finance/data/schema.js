/**
 * Data schema validation and normalization for finance inputs.
 * Catches unit/scale mismatches early with clear, analyst-friendly errors.
 * Provides strict ranges and type checks for common financial datasets.
 */

import { makePolicy } from "../valuation-core/policy.js";

/**
 * @typedef {Object} ValidationIssue
 * @property {"error"|"warning"} level
 * @property {string} field
 * @property {string} message
 */

/**
 * Validate a number within optional range.
 * @param {string} field
 * @param {any} value
 * @param {{min?:number,max?:number,allowNaN?:boolean}} [opts]
 * @returns {ValidationIssue[]}
 */
export function validateNumber(field, value, opts = {}) {
  const issues = [];
  if (typeof value !== "number" || !isFinite(value)) {
    issues.push({ level: "error", field, message: `Expected finite number, got ${value}` });
    return issues;
  }
  if (opts.min != null && value < opts.min) {
    issues.push({ level: "error", field, message: `Value ${value} < min ${opts.min}` });
  }
  if (opts.max != null && value > opts.max) {
    issues.push({ level: "error", field, message: `Value ${value} > max ${opts.max}` });
  }
  return issues;
}

/**
 * Validate decimal rate in [0,1].
 * @param {string} field
 * @param {any} value
 */
export function validateRate01(field, value) {
  return validateNumber(field, value, { min: 0, max: 1 });
}

/**
 * Validate array of numbers with length > 0.
 * @param {string} field
 * @param {any} arr
 * @param {{min?:number,max?:number}} [opts] - constraints per element
 */
export function validateNumberArray(field, arr, opts = {}) {
  const issues = [];
  if (!Array.isArray(arr) || arr.length === 0) {
    issues.push({ level: "error", field, message: "Expected non-empty number[]"});
    return issues;
  }
  arr.forEach((v, i) => {
    issues.push(...validateNumber(`${field}[${i}]`, v, opts));
  });
  return issues;
}

/**
 * Validate WACC input schema quickly.
 * @param {Object} data
 * @param {number} data.rf
 * @param {number} data.beta
 * @param {number} data.erp
 * @param {number} data.costOfDebt
 * @param {number} data.taxRate
 * @param {number} [data.targetLeverage]
 * @returns {ValidationIssue[]}
 */
export function validateWaccSchema(data) {
  const issues = [];
  issues.push(...validateNumber("rf", data.rf));
  issues.push(...validateNumber("beta", data.beta));
  issues.push(...validateNumber("erp", data.erp));
  issues.push(...validateNumber("costOfDebt", data.costOfDebt, { min: 0 }));
  issues.push(...validateRate01("taxRate", data.taxRate));
  if (data.targetLeverage != null) {
    issues.push(...validateRate01("targetLeverage", data.targetLeverage));
  }
  return issues;
}

/**
 * Validate DCF inputs (cash flows and discount rate). Terminal checked elsewhere.
 * @param {Object} data
 * @param {number[]} data.cashFlows
 * @param {number} data.discountRate
 * @returns {ValidationIssue[]}
 */
export function validateDcfSchema(data) {
  const issues = [];
  issues.push(...validateNumberArray("cashFlows", data.cashFlows));
  issues.push(...validateNumber("discountRate", data.discountRate));
  return issues;
}

/**
 * Normalize booleans and enforce strict types to reduce UI-originated ambiguity.
 * Currently a placeholder for future normalization (e.g., strings "0.05" -> 0.05 guarded conversion).
 * @param {Object} payload
 * @returns {Object}
 */
export function normalizePayload(payload) {
  return payload;
}

/**
 * Validate payload with a provided validator; throw or return issues according to policy.
 * @param {any} payload
 * @param {(p:any)=>ValidationIssue[]} validator
 * @param {ReturnType<typeof makePolicy>} [policy]
 * @returns {{ok:boolean, issues:ValidationIssue[]}}
 */
export function validateOrThrow(payload, validator, policy) {
  const p = makePolicy(policy);
  const issues = validator(payload);
  const errors = issues.filter((i) => i.level === "error");
  if (errors.length && p.errors.throwOnInvalid) {
    const msg = errors.map((e) => `${e.field}: ${e.message}`).join("; ");
    throw new Error(`Schema validation failed: ${msg}`);
  }
  return { ok: errors.length === 0, issues };
}

export default {
  validateNumber,
  validateRate01,
  validateNumberArray,
  validateWaccSchema,
  validateDcfSchema,
  normalizePayload,
  validateOrThrow
};
