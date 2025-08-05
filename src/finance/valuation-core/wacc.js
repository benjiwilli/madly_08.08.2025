/**
 * WACC computation utilities with clear policy and validation.
 * Provides CAPM-based cost of equity and post-tax cost of debt, with capital structure targets.
 */

import { round, makePolicy } from "./policy.js";

/**
 * @typedef {Object} WaccInputs
 * @property {number} rf - Risk-free rate (decimal, e.g., 0.04 for 4%)
 * @property {number} beta - Levered beta (unitless)
 * @property {number} erp - Equity risk premium (decimal, e.g., 0.05 for 5%)
 * @property {number} costOfDebt - Pre-tax cost of debt (decimal)
 * @property {number} taxRate - Marginal tax rate (decimal)
 * @property {number} [targetLeverage=0.0] - Net debt to total capital (D/(D+E)), range [0,1]
 * @property {ReturnType<typeof makePolicy>} [policy]
 */

/**
 * Validate numeric field.
 * @param {string} name
 * @param {any} v
 * @param {(v:number)=>boolean} [predicate]
 */
function assertNumber(name, v, predicate) {
  if (typeof v !== "number" || !isFinite(v)) {
    throw new Error(`WACC: ${name} must be a finite number. Got: ${v}`);
  }
  if (predicate && !predicate(v)) {
    throw new Error(`WACC: ${name} failed validation. Got: ${v}`);
  }
}

/**
 * Compute cost of equity using CAPM.
 * ke = rf + beta * ERP
 * @param {number} rf
 * @param {number} beta
 * @param {number} erp
 */
export function costOfEquityCAPM(rf, beta, erp) {
  assertNumber("rf", rf);
  assertNumber("beta", beta);
  assertNumber("erp", erp);
  return rf + beta * erp;
}

/**
 * Compute after-tax cost of debt.
 * kd_post = costOfDebt * (1 - taxRate)
 * @param {number} costOfDebt
 * @param {number} taxRate
 */
export function costOfDebtAfterTax(costOfDebt, taxRate) {
  assertNumber("costOfDebt", costOfDebt);
  assertNumber("taxRate", taxRate, (t) => t >= 0 && t <= 1);
  return costOfDebt * (1 - taxRate);
}

/**
 * Compute WACC given inputs and policy.
 * WACC = ke * (E/V) + kd_post * (D/V)
 * With D/V = targetLeverage, E/V = 1 - targetLeverage.
 * @param {WaccInputs} inputs
 * @returns {{wacc:number, ke:number, kdPost:number, weights:{debt:number,equity:number}}}
 */
export function computeWACC(inputs) {
  const p = makePolicy(inputs.policy);
  const {
    rf,
    beta,
    erp,
    costOfDebt,
    taxRate,
    targetLeverage = 0.0
  } = inputs;

  assertNumber("rf", rf);
  assertNumber("beta", beta);
  assertNumber("erp", erp);
  assertNumber("costOfDebt", costOfDebt);
  assertNumber("taxRate", taxRate, (t) => t >= 0 && t <= 1);
  assertNumber("targetLeverage", targetLeverage, (x) => x >= 0 && x <= 1);

  const ke = costOfEquityCAPM(rf, beta, erp);
  const kdPost = costOfDebtAfterTax(costOfDebt, taxRate);

  const D_over_V = targetLeverage;
  const E_over_V = 1 - D_over_V;

  const waccRaw = ke * E_over_V + kdPost * D_over_V;
  const wacc = round(waccRaw, p.precision.internal);

  return {
    wacc,
    ke,
    kdPost,
    weights: { debt: D_over_V, equity: E_over_V }
  };
}

export default {
  computeWACC,
  costOfEquityCAPM,
  costOfDebtAfterTax
};
