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

  // Enhanced terminal value handling with multiple methodologies
  let pvTerminal = 0;
  if (terminal && typeof terminal.tv === "number" && isFinite(terminal.tv)) {
    const N = cashFlows.length;
    let terminalDiscountFactor;
    
    // Support different terminal value timing conventions
    switch (terminal.method) {
      case "gordon_growth":
        // Gordon Growth Model: TV = FCF_{n+1} / (WACC - g)
        // where FCF_{n+1} = FCF_n * (1 + g)
        const lastCashFlow = cashFlows[cashFlows.length - 1] || 0;
        const terminalGrowthRate = terminal.growthRate || 0;
        const normalizedFCF = lastCashFlow * (1 + terminalGrowthRate);
        const gordonTV = normalizedFCF / (discountRate - terminalGrowthRate);
        terminalDiscountFactor = useMidYear ? Math.pow(1 + discountRate, N - 0.5) : Math.pow(1 + discountRate, N);
        pvTerminal = gordonTV / terminalDiscountFactor;
        break;
        
      case "exit_multiple":
        // Exit Multiple Method: TV = Terminal EBITDA * Exit Multiple
        // Assumes terminal.tv is the calculated terminal value from EBITDA * multiple
        terminalDiscountFactor = Math.pow(1 + discountRate, N);
        pvTerminal = terminal.tv / terminalDiscountFactor;
        break;
        
      case "h_model":
        // H-Model for declining growth scenarios
        const initialGrowth = terminal.initialGrowth || 0;
        const terminalGrowth = terminal.terminalGrowth || 0;
        const halfLife = terminal.halfLife || 10;
        const baseCashFlow = cashFlows[cashFlows.length - 1] || 0;
        
        // H-Model formula: TV = FCF * [(1+g_L)/(r-g_L)] * [1 + ((g_S-g_L)*H)/(2*(r-g_L))]
        const hModelTV = baseCashFlow * 
          ((1 + terminalGrowth) / (discountRate - terminalGrowth)) *
          (1 + ((initialGrowth - terminalGrowth) * halfLife) / (2 * (discountRate - terminalGrowth)));
        terminalDiscountFactor = Math.pow(1 + discountRate, N);
        pvTerminal = hModelTV / terminalDiscountFactor;
        break;
        
      case "perpetuity_growth":
        // Perpetuity Growth with fade model
        const perpetuityGrowth = terminal.growthRate || 0;
        const fadeYears = terminal.fadeYears || 0;
        
        if (fadeYears > 0) {
          // Implement fade to terminal growth
          const initialTerminalGrowth = terminal.initialGrowth || perpetuityGrowth;
          const baseFCF = cashFlows[cashFlows.length - 1] || 0;
          let cumulativePV = 0;
          
          // Fade period cash flows
          for (let year = 1; year <= fadeYears; year++) {
            const fadeRatio = year / fadeYears;
            const growthRate = initialTerminalGrowth * (1 - fadeRatio) + perpetuityGrowth * fadeRatio;
            const fcf = baseFCF * Math.pow(1 + growthRate, year);
            const pv = fcf / Math.pow(1 + discountRate, N + year);
            cumulativePV += pv;
          }
          
          // Terminal perpetuity after fade
          const finalFCF = baseFCF * Math.pow(1 + perpetuityGrowth, fadeYears + 1);
          const perpetuityValue = finalFCF / (discountRate - perpetuityGrowth);
          const perpetuityPV = perpetuityValue / Math.pow(1 + discountRate, N + fadeYears);
          
          pvTerminal = cumulativePV + perpetuityPV;
        } else {
          // Simple perpetuity growth
          const finalCashFlow = cashFlows[cashFlows.length - 1] || 0;
          const nextYearCashFlow = finalCashFlow * (1 + perpetuityGrowth);
          const terminalValue = nextYearCashFlow / (discountRate - perpetuityGrowth);
          terminalDiscountFactor = Math.pow(1 + discountRate, N);
          pvTerminal = terminalValue / terminalDiscountFactor;
        }
        break;
        
      default:
        // Legacy method - direct terminal value
        terminalDiscountFactor = Math.pow(1 + discountRate, N);
        pvTerminal = terminal.tv / terminalDiscountFactor;
        break;
    }
    
    // Sanity checks for terminal value
    if (!isFinite(pvTerminal) || pvTerminal < 0) {
      console.warn(`Invalid terminal value calculated: ${pvTerminal}. Using fallback.`);
      pvTerminal = terminal.tv / Math.pow(1 + discountRate, N);
    }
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
      mode,
      terminalMethod: terminal?.method || "legacy",
      terminalValue: terminal?.tv || 0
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

/**
 * Enhanced terminal value computation with institutional-grade methodologies
 * 
 * @param {Object} params Terminal value parameters
 * @param {number[]} cashFlows Historical cash flow projections
 * @param {number} discountRate WACC or cost of equity
 * @returns {Object} Terminal value analysis
 */
export function computeTerminalValue({
  method = "gordon_growth",
  cashFlows,
  discountRate,
  growthRate = 0.03,
  initialGrowth,
  terminalGrowth,
  halfLife = 10,
  fadeYears = 5,
  ebitda,
  exitMultiple,
  sensitivityRanges = {}
}) {
  const lastCashFlow = cashFlows[cashFlows.length - 1] || 0;
  const N = cashFlows.length;
  let terminalValue = 0;
  let methodology = method;
  let assumptions = {};
  
  // Validate inputs
  if (discountRate <= growthRate && (method === "gordon_growth" || method === "perpetuity_growth")) {
    console.warn("Discount rate must exceed growth rate for Gordon Growth model");
    // Fall back to exit multiple if available
    if (ebitda && exitMultiple) {
      methodology = "exit_multiple";
    } else {
      growthRate = Math.min(growthRate, discountRate - 0.005); // Ensure 50bps spread minimum
    }
  }
  
  switch (methodology) {
    case "gordon_growth":
      const nextYearFCF = lastCashFlow * (1 + growthRate);
      terminalValue = nextYearFCF / (discountRate - growthRate);
      assumptions = { growthRate, nextYearFCF, discountRate };
      break;
      
    case "exit_multiple":
      if (!ebitda || !exitMultiple) {
        throw new Error("EBITDA and exit multiple required for exit multiple method");
      }
      terminalValue = ebitda * exitMultiple;
      assumptions = { ebitda, exitMultiple };
      break;
      
    case "h_model":
      const hInitial = initialGrowth || growthRate + 0.02;
      const hTerminal = terminalGrowth || growthRate;
      terminalValue = lastCashFlow * 
        ((1 + hTerminal) / (discountRate - hTerminal)) *
        (1 + ((hInitial - hTerminal) * halfLife) / (2 * (discountRate - hTerminal)));
      assumptions = { initialGrowth: hInitial, terminalGrowth: hTerminal, halfLife };
      break;
      
    default:
      // Simple perpetuity
      terminalValue = lastCashFlow * (1 + growthRate) / (discountRate - growthRate);
      assumptions = { growthRate };
  }
  
  // Sensitivity analysis
  const sensitivity = {};
  if (sensitivityRanges.growthRate) {
    const { min = growthRate - 0.01, max = growthRate + 0.01, steps = 5 } = sensitivityRanges.growthRate;
    sensitivity.growthRate = [];
    for (let i = 0; i <= steps; i++) {
      const testGrowth = min + (max - min) * (i / steps);
      if (testGrowth < discountRate - 0.001) {
        const testTV = lastCashFlow * (1 + testGrowth) / (discountRate - testGrowth);
        sensitivity.growthRate.push({ growthRate: testGrowth, terminalValue: testTV });
      }
    }
  }
  
  if (sensitivityRanges.discountRate) {
    const { min = discountRate - 0.02, max = discountRate + 0.02, steps = 5 } = sensitivityRanges.discountRate;
    sensitivity.discountRate = [];
    for (let i = 0; i <= steps; i++) {
      const testDiscount = min + (max - min) * (i / steps);
      if (testDiscount > growthRate + 0.001) {
        const testTV = lastCashFlow * (1 + growthRate) / (testDiscount - growthRate);
        sensitivity.discountRate.push({ discountRate: testDiscount, terminalValue: testTV });
      }
    }
  }
  
  // Terminal value quality metrics
  const impliedGrowthRate = methodology === "exit_multiple" ? 
    ((terminalValue / lastCashFlow) * (discountRate - growthRate) - 1) : growthRate;
  const terminalValueAsPercent = terminalValue / (terminalValue + cashFlows.reduce((sum, cf, i) => 
    sum + cf / Math.pow(1 + discountRate, i + 1), 0));
  
  return {
    terminalValue,
    methodology,
    assumptions,
    sensitivity,
    qualityMetrics: {
      impliedGrowthRate,
      terminalValueAsPercentOfEV: terminalValueAsPercent,
      isReasonable: terminalValueAsPercent < 0.8 && terminalValueAsPercent > 0.3
    }
  };
}

/**
 * Multi-stage DCF with enhanced terminal value modeling
 */
export function computeMultiStageDCF({
  stages = [],
  terminalStage,
  discountRate,
  midYear,
  policy
}) {
  if (!stages.length || !terminalStage) {
    throw new Error("Multi-stage DCF requires at least one growth stage and terminal stage");
  }
  
  let allCashFlows = [];
  let currentPeriod = 0;
  
  // Build cash flows for each stage
  for (const stage of stages) {
    const { years, initialCashFlow, growthRate, margins } = stage;
    let stageCashFlow = initialCashFlow;
    
    for (let year = 1; year <= years; year++) {
      stageCashFlow *= (1 + growthRate);
      if (margins && margins[year - 1]) {
        stageCashFlow *= (1 + margins[year - 1]); // Additional margin adjustments
      }
      allCashFlows.push(stageCashFlow);
      currentPeriod++;
    }
  }
  
  // Calculate terminal value using enhanced methodology
  const terminalValueCalc = computeTerminalValue({
    ...terminalStage,
    cashFlows: allCashFlows,
    discountRate
  });
  
  // Run DCF with enhanced terminal value
  return computeDCF({
    cashFlows: allCashFlows,
    discountRate,
    terminal: {
      tv: terminalValueCalc.terminalValue,
      method: terminalValueCalc.methodology,
      ...terminalValueCalc.assumptions
    },
    midYear,
    policy
  });
}

export default {
  computeDCF,
  computeDCF_FCFF,
  computeDCF_FCFE,
  computeTerminalValue,
  computeMultiStageDCF
};
