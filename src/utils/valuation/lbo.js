/**
 * LBO Engine (annual periods)
 * Pure, deterministic engine for LBO schedules, cash waterfall, covenants, and returns.
 * Units: rates as decimals in engine; UI should convert using units.js helpers.
 *
 * Additions in polish:
 * - Covenant thresholds with breach flags and headroom.
 * - Optional interim equity distributions (sweep to equity) after debt service and minCash.
 * - Cash waterfall breakdown per period for visualization.
 */

import { num, clamp } from "./units";

/**
 * Main LBO entry point.
 * @param {Object} inputs
 * @returns {Object} outputs
 *
 * Extended Inputs:
 * - covenantLimits?: { maxLeverage?: number[], minInterestCoverage?: number[] } // per-period arrays or scalars
 * - equityDistribution?: boolean // if true, sweep excess cash to equity after optional debt repayments
 */
export function lbo(inputs) {
  const years = Math.max(1, Math.floor(num(inputs.years, 5)));
  const periods = Array.from({ length: years }, (_, i) => i + 1);
  const taxRate = clamp(num(inputs.taxRate, 0.25), 0, 1);
  const minCash = Math.max(0, num(inputs.minCash, 0));
  const sweep = !!inputs.sweep;
  const equityDistribution = !!inputs.equityDistribution;
  const exitYear = clamp(num(inputs.exitYear, years), 1, years);

  const ebitdaArr = expandToArray(inputs.ebitda, years, 0);
  const capexArr = expandToArray(inputs.capex ?? 0, years, 0);
  const dNwcArr = expandToArray(inputs.deltaNWC ?? 0, years, 0);
  const otherArr = expandToArray(inputs.otherCashItems ?? 0, years, 0);
  const maxLevArr = expandToArray(inputs.covenantLimits?.maxLeverage ?? null, years, null);
  const minICArr = expandToArray(inputs.covenantLimits?.minInterestCoverage ?? null, years, null);

  // Initialize debt schedules
  const trancheKeys = (inputs.tranches || []).map(t => t.name || "Tranche");
  const debtByTranche = {};
  for (const t of inputs.tranches || []) {
    debtByTranche[t.name] = initDebtVectors(years);
  }
  let revolver = null;
  const revConfig = (inputs.tranches || []).find(t => t.revolver);
  if (revConfig && revConfig.revolver) {
    revolver = initRevolverVectors(years);
  }

  // Equity bridge at close
  const entryEV = num(inputs.entryEV, 0);
  const closeDebt = sum((inputs.tranches || []).map(t => num(t.opening, 0)));
  const fees = num(inputs.fees, 0);
  const cashAtClose = 0;
  const netDebtAtClose = closeDebt - cashAtClose;
  const equityContribution = Math.max(0, entryEV + fees - closeDebt);

  // Per-period computation
  let cash = 0;

  const cashInterestTotal = new Array(years).fill(0);
  const totalInterest = new Array(years).fill(0);
  const mandatoryDebtService = new Array(years).fill(0);
  const optionalRepayTotal = new Array(years).fill(0);
  const endingCash = new Array(years).fill(0);
  const equityDistributions = new Array(years).fill(0);

  // Waterfall components for visualization
  const waterfall = {
    EBITDA: new Array(years).fill(0),
    Taxes: new Array(years).fill(0),
    Capex: new Array(years).fill(0),
    DeltaNWC: new Array(years).fill(0),
    CashInterest: new Array(years).fill(0),
    MandatoryDebt: new Array(years).fill(0),
    OptionalDebt: new Array(years).fill(0),
    EquityDist: new Array(years).fill(0) // if enabled
  };

  const trancheState = (inputs.tranches || []).map(t => ({
    name: t.name,
    rate: rateWithFloor(num(t.rate, 0), num(t.rateFloor, 0)),
    PIK: !!t.PIK,
    cashPay: t.cashPay !== false,
    amortSchedule: t.amortSchedule || "none",
    amortPctPerPeriod: num(t.amortPctPerPeriod, 0),
    customAmort: Array.isArray(t.customAmort) ? t.customAmort.slice(0, years) : null,
    revolver: t.revolver ? { ...t.revolver } : null,
    begBal: num(t.opening, 0)
  }));

  for (const t of trancheState) {
    debtByTranche[t.name].begBal[0] = t.begBal;
  }
  if (revolver) revolver.begBal[0] = 0;

  for (let p = 0; p < years; p++) {
    const EBITDA = ebitdaArr[p] || 0;
    waterfall.EBITDA[p] = EBITDA;

    // 1) Interest per tranche
    for (const t of trancheState) {
      const r = t.rate;
      const interest = t.begBal * r;
      const cashPortion = t.PIK ? 0 : interest;
      const pikPortion = t.PIK ? interest : 0;

      totalInterest[p] += interest;
      cashInterestTotal[p] += cashPortion;

      const vec = debtByTranche[t.name];
      vec.interestCash[p] = cashPortion;
      vec.interestPIK[p] = pikPortion;
    }

    // Revolver interest and commitment fee
    if (revConfig && revConfig.revolver && revolver) {
      const rvr = revConfig.revolver;
      const revRate = rateWithFloor(num(rvr.rate, revConfig.rate || 0), 0);
      const comm = num(rvr.commitmentFee, 0);
      const beg = p === 0 ? 0 : revolver.endBal[p - 1];
      revolver.begBal[p] = beg;

      const interestCash = beg * revRate;
      const undrawn = Math.max(0, num(rvr.max, 0) - beg);
      const commitmentFee = undrawn * comm;

      revolver.interestCash[p] = interestCash;
      revolver.commitmentFee[p] = commitmentFee;

      totalInterest[p] += interestCash + commitmentFee;
      cashInterestTotal[p] += interestCash + commitmentFee;
    }

    // 2) Taxes (on EBT using cash interest)
    const EBIT = EBITDA;
    const EBT = EBIT - cashInterestTotal[p];
    const taxes = Math.max(0, EBT) * taxRate;
    waterfall.Taxes[p] = taxes;
    waterfall.CashInterest[p] = cashInterestTotal[p];

    // 3) Op cash before financing
    let operatingCash =
      EBITDA - taxes - (capexArr[p] || 0) - (dNwcArr[p] || 0) - (otherArr[p] || 0) - cashInterestTotal[p];
    waterfall.Capex[p] = capexArr[p] || 0;
    waterfall.DeltaNWC[p] = dNwcArr[p] || 0;

    // 4) Mandatory amortization
    let mandatoryThisPeriod = 0;
    for (const t of trancheState) {
      const amort = computeMandatoryAmort(t, p, years);
      const pay = Math.min(amort, t.begBal);
      debtByTranche[t.name].mandatoryAmort[p] = pay;
      mandatoryThisPeriod += pay;
    }

    // 5) Cash after mandatory
    let availableCash = cash + operatingCash - mandatoryThisPeriod;
    waterfall.MandatoryDebt[p] = mandatoryThisPeriod;

    // 6) Revolver draw to maintain minCash
    if (revConfig && revConfig.revolver && revolver) {
      const need = minCash - availableCash;
      if (need > 0) {
        const prev = p === 0 ? 0 : revolver.endBal[p - 1];
        const draw = Math.min(need, num(revConfig.revolver.max, 0) - prev);
        if (draw > 0) {
          availableCash += draw;
          revolver.draws[p] = draw;
          revolver.begBal[p] = prev;
          revolver.endBal[p] = prev + draw;
        } else {
          revolver.draws[p] = 0;
          revolver.endBal[p] = prev;
        }
      } else {
        revolver.draws[p] = 0;
        revolver.endBal[p] = revolver.begBal[p];
      }
    }

    // 7) Optional debt repayments (sweep) maintaining minCash
    let optionalPool = Math.max(0, availableCash - minCash);
    if (sweep && optionalPool > 0) {
      // revolver first if configured
      if (revConfig && revConfig.revolver && revolver && revConfig.revolver.sweepFirst) {
        const payRev = Math.min(optionalPool, revolver.endBal[p]);
        if (payRev > 0) {
          revolver.paydowns[p] = payRev;
          revolver.endBal[p] -= payRev;
          optionalPool -= payRev;
          optionalRepayTotal[p] += payRev;
        }
      }
      for (const t of trancheState) {
        if (optionalPool <= 0) break;
        const maxPay = t.begBal - (debtByTranche[t.name].mandatoryAmort[p] || 0);
        const pay = Math.max(0, Math.min(maxPay, optionalPool));
        if (pay > 0) {
          debtByTranche[t.name].optionalRepay[p] = pay;
          optionalPool -= pay;
          optionalRepayTotal[p] += pay;
        }
      }
      if (revConfig && revConfig.revolver && revolver && !revConfig.revolver.sweepFirst && optionalPool > 0) {
        const payRev = Math.min(optionalPool, revolver.endBal[p]);
        if (payRev > 0) {
          revolver.paydowns[p] = payRev;
          revolver.endBal[p] -= payRev;
          optionalPool -= payRev;
          optionalRepayTotal[p] += payRev;
        }
      }
      availableCash = minCash + optionalPool;
    } else {
      if (revolver) revolver.paydowns[p] = revolver.paydowns[p] || 0;
    }
    waterfall.OptionalDebt[p] = optionalRepayTotal[p];

    // 8) Optional equity distributions
    let equityDistThis = 0;
    if (equityDistribution) {
      const excess = Math.max(0, availableCash - minCash);
      if (excess > 0) {
        equityDistThis = excess;
        availableCash -= excess;
      }
    }
    equityDistributions[p] = equityDistThis;
    waterfall.EquityDist[p] = equityDistThis;

    // 9) Update tranche end balances with PIK and amort
    for (const t of trancheState) {
      const vec = debtByTranche[t.name];
      const mand = vec.mandatoryAmort[p] || 0;
      const opt = vec.optionalRepay[p] || 0;
      const pik = vec.interestPIK[p] || 0;
      const end = Math.max(0, t.begBal + pik - mand - opt);
      vec.endBal[p] = end;
    }

    mandatoryDebtService[p] = mandatoryThisPeriod;
    endingCash[p] = availableCash;

    // 10) Prepare next period
    for (const t of trancheState) {
      t.begBal = debtByTranche[t.name].endBal[p];
      if (p + 1 < years) debtByTranche[t.name].begBal[p + 1] = t.begBal;
    }
    if (revolver) {
      if (p + 1 < years) revolver.begBal[p + 1] = revolver.endBal[p];
    }
    cash = availableCash;
  }

  // Covenant metrics
  const leverage = periods.map((_, i) => {
    const netDebt = totalEndDebtAt(i) - endingCash[i];
    const e = Math.max(0.000001, ebitdaArr[i] || 0);
    return netDebt / e;
  });
  const interestCoverage = periods.map((_, i) => {
    const e = Math.max(0.000001, ebitdaArr[i] || 0);
    const ci = Math.max(0.000001, cashInterestTotal[i]);
    return e / ci;
  });
  const leverageLimit = maxLevArr;
  const interestCoverageLimit = minICArr;

  const leverageHeadroom = leverage.map((L, i) => {
    const lim = leverageLimit[i];
    return lim == null ? null : lim - L;
  });
  const interestCoverageHeadroom = interestCoverage.map((IC, i) => {
    const lim = interestCoverageLimit[i];
    return lim == null ? null : IC - lim;
  });
  const leverageBreach = leverageHeadroom.map(h => (h == null ? false : h < 0));
  const interestCoverageBreach = interestCoverageHeadroom.map(h => (h == null ? false : h < 0));

  // Exit returns
  const exitIdx = exitYear - 1;
  const EBITDA_exit = ebitdaArr[exitIdx] || 0;
  const exitEV = num(inputs.exitMultiple, 0) * EBITDA_exit;
  const netDebtAtExit = totalEndDebtAt(exitIdx) - endingCash[exitIdx];
  const equityExit = Math.max(0, exitEV - netDebtAtExit);

  const equityFlows = new Array(years + 1).fill(0);
  equityFlows[0] = -equityContribution;
  for (let i = 0; i < years; i++) {
    equityFlows[i + 1] = equityDistributions[i] || 0;
  }
  equityFlows[exitIdx + 1] += equityExit;

  const MOIC = equityContribution > 0 ? (sum(equityFlows.slice(1)) / Math.abs(equityFlows[0])) : 0;
  const IRR = xirrAnnual(equityFlows);

  return {
    schedules: {
      periods,
      debtByTranche,
      revolver: revolver || undefined
    },
    cashflows: {
      ebitda: ebitdaArr,
      ebt: periods.map((_, i) => (ebitdaArr[i] || 0) - cashInterestTotal[i]),
      taxes: periods.map((_, i) => Math.max(0, ((ebitdaArr[i] || 0) - cashInterestTotal[i])) * taxRate),
      capex: capexArr,
      deltaNWC: dNwcArr,
      interestTotal: totalInterest,
      cashInterest: cashInterestTotal,
      mandatoryDebtService,
      optionalRepayTotal,
      equityDistributions,
      endingCash,
      waterfall
    },
    equityBridge: {
      entryEV,
      netDebtAtClose,
      fees,
      equityContribution
    },
    covenants: {
      leverage,
      interestCoverage,
      leverageLimit,
      interestCoverageLimit,
      leverageHeadroom,
      interestCoverageHeadroom,
      leverageBreach,
      interestCoverageBreach
    },
    returns: {
      equityFlows,
      MOIC,
      IRR
    }
  };

  function totalEndDebtAt(i) {
    let sumBal = 0;
    for (const key of trancheKeys) {
      sumBal += num(debtByTranche[key].endBal[i], 0);
    }
    if (revolver) sumBal += num(revolver.endBal[i], 0);
    return sumBal;
  }
}

/**
 * Sensitivity helper unchanged
 */
export function computeGrid(baseInputs, axes, metric = (o) => o.returns.IRR) {
  const { leverageScalars = [0.8, 1.0, 1.2], exitMultiples = [6, 8, 10] } = axes || {};
  const z = leverageScalars.map((lev) => {
    return exitMultiples.map((em) => {
      const inputs = JSON.parse(JSON.stringify(baseInputs));
      inputs.exitMultiple = em;
      inputs.tranches = (inputs.tranches || []).map(t => {
        if (t.revolver) return t;
        return { ...t, opening: num(t.opening, 0) * lev };
      });
      const out = lbo(inputs);
      return metric(out);
    });
  });
  return { x: leverageScalars, y: exitMultiples, z };
}

// -------------------- Internal helpers --------------------

function expandToArray(val, n, def = 0) {
  if (val == null) return new Array(n).fill(def);
  if (Array.isArray(val)) {
    const arr = val.slice(0, n);
    while (arr.length < n) arr.push(def);
    return arr;
  }
  return Array.from({ length: n }, () => num(val, def));
}

function initDebtVectors(n) {
  return {
    begBal: new Array(n).fill(0),
    interestCash: new Array(n).fill(0),
    interestPIK: new Array(n).fill(0),
    mandatoryAmort: new Array(n).fill(0),
    optionalRepay: new Array(n).fill(0),
    endBal: new Array(n).fill(0)
  };
}

function initRevolverVectors(n) {
  return {
    begBal: new Array(n).fill(0),
    draws: new Array(n).fill(0),
    paydowns: new Array(n).fill(0),
    interestCash: new Array(n).fill(0),
    commitmentFee: new Array(n).fill(0),
    endBal: new Array(n).fill(0)
  };
}

function rateWithFloor(rate, floor) {
  return Math.max(num(rate, 0), num(floor, 0));
}

function computeMandatoryAmort(tranche, p, years) {
  const remaining = tranche.begBal;
  if (remaining <= 0) return 0;
  const sched = tranche.amortSchedule || "none";
  if (sched === "none") return 0;
  if (sched === "straight") {
    const base = tranche.amortPctPerPeriod > 0 ? tranche.amortPctPerPeriod : (1 / years);
    return Math.min(remaining, base * trancheOriginalOpening(tranche));
  }
  if (sched === "custom" && tranche.customAmort) {
    return Math.min(remaining, num(tranche.customAmort[p], 0));
  }
  return 0;
}

const SYM_ORIG_OPEN = Symbol("origOpening");
function trancheOriginalOpening(tranche) {
  if (tranche[SYM_ORIG_OPEN] == null) {
    tranche[SYM_ORIG_OPEN] = tranche.begBal;
  }
  return tranche[SYM_ORIG_OPEN];
}

function xirrAnnual(flows) {
  const maxIter = 50;
  const tol = 1e-7;
  let r = 0.2;
  for (let i = 0; i < maxIter; i++) {
    const { f, df } = npvAndDeriv(flows, r);
    if (Math.abs(f) < tol) return r;
    const step = f / df;
    r = r - step;
    if (!Number.isFinite(r) || r < -0.9999) break;
  }
  let lo = -0.9, hi = 10;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fmid = npv(flows, mid);
    if (Math.abs(fmid) < tol) return mid;
    const flo = npv(flows, lo);
    if (Math.sign(flo) === Math.sign(fmid)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return 0.2;

  function npvAndDeriv(cfs, rate) {
    let f = 0, df = 0;
    for (let t = 0; t < cfs.length; t++) {
      const denom = Math.pow(1 + rate, t);
      f += cfs[t] / denom;
      if (t > 0) {
        df += -t * cfs[t] / Math.pow(1 + rate, t + 1);
      }
    }
    return { f, df: df || 1e-9 };
  }
  function npv(cfs, rate) {
    let f = 0;
    for (let t = 0; t < cfs.length; t++) {
      f += cfs[t] / Math.pow(1 + rate, t);
    }
    return f;
  }
}

function sum(arr) {
  return arr.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
}
