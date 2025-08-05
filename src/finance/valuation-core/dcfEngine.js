/**
 * Deterministic DCF engine supporting FCFF and FCFE with optional mid-year convention.
 * Provides period cash flow discounting, terminal value integration, and policy rounding.
 *
 * Assumptions:
 * - Periods are annual and sequential (t = 1..N)
 * - Discount rate is WACC for FCFF, Ke for FCFE (caller supplies appropriate rate)
 * - Mid-year convention discounts by (t - 0.5) if enabled
 */

import { round, makePolicy } from "./policy.js";

/**
 * @typedef {"FCFF"|"FCFE"} DcfMode
 *
 * @typedef {Object} DcfInputs
 * @property {number[]} cashFlows - Array of projected cash flows by period (t=1..N), unscaled currency
 * @property {number} discountRate - Discount rate (decimal). Use WACC for FCFF, Ke for FCFE
 * @property {{ tv:number, method:string }} [terminal] - Terminal value computed externally and placed at period N (as-of end of final projected period)
 * @property {boolean} [midYear] - Override policy mid-year convention; if undefined, use policy.date.midYearConvention
 * @property {DcfMode} [mode="FCFF"] - Mode descriptor for output context
 * @property {ReturnType<typeof makePolicy>} [policy]
 *
 * @returns {{
 *  enterpriseValue:number,
 *  pvCashFlows:number[],
 *  sumPVCashFlows:number,
 *  pvTerminal:number,
 *  inputsEcho:{ periods:number, discountRate:number, midYear:boolean, mode:DcfMode }
 * }}
 */
export function computeDCF({
  cashFlows,
  discountRate,
  terminal,
  midYear,
  mode = "FCFF",
  policy
}) {
  const p = makePolicy(policy);

  // Validations
  if (!Array.isArray(cashFlows) || cashFlows.length === 0) {
    throw new Error("DCF: cashFlows must be a non-empty array.");
  }
  if (typeof discountRate !== "number" || !isFinite(discountRate) || discountRate <= -0.999) {
    throw new Error(`DCF: discountRate must be a finite number greater than -100%. Got: ${discountRate}`);
    // allow negative rates slightly above -100% but guard against divide by near-zero in pow
  }

  const useMidYear = typeof midYear === "boolean" ? midYear : !!p.date.midYearConvention;

  /** Discount factor for period t (1-indexed). */
  const df = (t) => {
    const effectiveT = useMidYear ? t - 0.5 : t;
    return Math.pow(1 + discountRate, effectiveT);
  };

  // Present value of staged cash flows
  const pvCashFlows = cashFlows.map((cf, idx) => {
    const t = idx + 1;
    const denom = df(t);
    return cf / denom;
  });

  const sumPVCashFlows = pvCashFlows.reduce((a, b) => a + b, 0);

  // Terminal value handling:
  // Interpret provided terminal.tv as occurring at end of final projection period (t = N).
  // If mid-year convention is on, terminal value timing is typically end of period N,
  // which coincides with t = N, not N - 0.5.
  let pvTerminal = 0;
  if (terminal && typeof terminal.tv === "number" && isFinite(terminal.tv)) {
    const N = cashFlows.length;
    const denom = Math.pow(1 + discountRate, N); // end-of-period N convention for TV
    pvTerminal = terminal.tv / denom;
  }

  const enterpriseValueRaw = sumPVCashFlows + pvTerminal;
  const enterpriseValue = round(enterpriseValueRaw, p.precision.internal);

  return {
    enterpriseValue,
    pvCashFlows: pvCashFlows.map((v) => round(v, p.precision.internal)),
    sumPVCashFlows: round(sumPVCashFlows, p.precision.internal),
    pvTerminal: round(pvTerminal, p.precision.internal),
    inputsEcho: {
      periods: cashFlows.length,
      discountRate,
      midYear: useMidYear,
      mode
    }
  };
}

/**
 * Helper to compute FCFF from components (EBIT, tax rate, D&A, capex, delta NWC),
 * then run DCF. This is a convenience wrapper to encourage consistent schedules.
 *
 * FCFF_t = EBIT_t * (1 - taxRate) + D&A_t - Capex_t - ΔNWC_t
 *
 * @param {Object} args
 * @param {number[]} args.ebit
 * @param {number} args.taxRate
 * @param {number[]} args.dna
 * @param {number[]} args.capex
 * @param {number[]} args.deltaNWC
 * @param {number} args.wacc
 * @param {{ tv:number, method:string }} [args.terminal]
 * @param {boolean} [args.midYear]
 * @param {ReturnType<typeof makePolicy>} [args.policy]
 */
export function computeDCF_FCFF({
  ebit,
  taxRate,
  dna,
  capex,
  deltaNWC,
  wacc,
  terminal,
  midYear,
  policy
}) {
  const len = Math.max(ebit?.length || 0, dna?.length || 0, capex?.length || 0, deltaNWC?.length || 0);
  if (![ebit, dna, capex, deltaNWC].every((arr) => Array.isArray(arr) && arr.length === len)) {
    throw new Error("DCF_FCFF: All component arrays must be provided and have equal length.");
  }
  if (typeof taxRate !== "number" || !isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
    throw new Error(`DCF_FCFF: taxRate must be in [0,1]. Got: ${taxRate}`);
  }
  if (typeof wacc !== "number" || !isFinite(wacc)) {
    throw new Error(`DCF_FCFF: wacc must be a finite number. Got: ${wacc}`);
  }

  const cashFlows = ebit.map((eb, i) => eb * (1 - taxRate) + dna[i] - capex[i] - deltaNWC[i]);
  return computeDCF({
    cashFlows,
    discountRate: wacc,
    terminal,
    midYear,
    mode: "FCFF",
    policy
  });
}

/**
 * Helper for FCFE from components (Net Income, non-cash items, capex, ΔNWC, net borrowing).
 *
 * FCFE_t = NetIncome_t + NonCash_t - Capex_t - ΔNWC_t + NetBorrowing_t
 *
 * @param {Object} args
 * @param {number[]} args.netIncome
 * @param {number[]} args.nonCash
 * @param {number[]} args.capex
 * @param {number[]} args.deltaNWC
 * @param {number[]} args.netBorrowing
 * @param {number} args.ke - cost of equity
 * @param {{ tv:number, method:string }} [args.terminal]
 * @param {boolean} [args.midYear]
 * @param {ReturnType<typeof makePolicy>} [args.policy]
 */
export function computeDCF_FCFE({
  netIncome,
  nonCash,
  capex,
  deltaNWC,
  netBorrowing,
  ke,
  terminal,
  midYear,
  policy
}) {
  const len = Math.max(netIncome?.length || 0, nonCash?.length || 0, capex?.length || 0, deltaNWC?.length || 0, netBorrowing?.length || 0);
  if (![netIncome, nonCash, capex, deltaNWC, netBorrowing].every((arr) => Array.isArray(arr) && arr.length === len)) {
    throw new Error("DCF_FCFE: All component arrays must be provided and have equal length.");
  }
  if (typeof ke !== "number" || !isFinite(ke)) {
    throw new Error(`DCF_FCFE: ke must be a finite number. Got: ${ke}`);
  }

  const cashFlows = netIncome.map((ni, i) => ni + nonCash[i] - capex[i] - deltaNWC[i] + netBorrowing[i]);
  return computeDCF({
    cashFlows,
    discountRate: ke,
    terminal,
    midYear,
    mode: "FCFE",
    policy
  });
}

export default {
  computeDCF,
  computeDCF_FCFF,
  computeDCF_FCFE
};
