/**
 * Unit tests for LBO engine (annual).
 * Uses basic deterministic scenarios to validate schedules, revolver, covenants, and returns.
 */

import { lbo, computeGrid } from "../valuation/lbo";

describe("LBO Engine - Baseline behaviors", () => {
  it("no amortization vs straight-line amortization produces higher ending balances for no amort", () => {
    const base = {
      entryEV: 1000,
      years: 5,
      tranches: [
        { name: "TermLoan", opening: 600, rate: 0.08, amortSchedule: "none" }
      ],
      fees: 10,
      minCash: 20,
      sweep: true,
      taxRate: 0.25,
      exitMultiple: 8,
      ebitda: [120, 125, 130, 135, 140],
      capex: 20,
      deltaNWC: 0
    };
    const straight = {
      ...base,
      tranches: [
        { name: "TermLoan", opening: 600, rate: 0.08, amortSchedule: "straight", amortPctPerPeriod: 0.2 }
      ]
    };
    const o1 = lbo(base);
    const o2 = lbo(straight);
    const endNoAmort = o1.schedules.debtByTranche.TermLoan.endBal;
    const endStraight = o2.schedules.debtByTranche.TermLoan.endBal;
    // Straight line must not exceed no-amort at each period
    for (let i = 0; i < endNoAmort.length; i++) {
      expect(endStraight[i]).toBeLessThanOrEqual(endNoAmort[i] + 1e-6);
    }
  });

  it("PIK interest increases principal vs cash-pay", () => {
    const cashPay = {
      entryEV: 800,
      years: 5,
      tranches: [
        { name: "TL", opening: 400, rate: 0.1, amortSchedule: "none", PIK: false }
      ],
      minCash: 10,
      sweep: false,
      taxRate: 0.25,
      exitMultiple: 7,
      ebitda: [100, 100, 100, 100, 100],
      capex: 10,
      deltaNWC: 0
    };
    const pik = {
      ...cashPay,
      tranches: [
        { name: "TL", opening: 400, rate: 0.1, amortSchedule: "none", PIK: true }
      ]
    };
    const oc = lbo(cashPay);
    const op = lbo(pik);
    // PIK should have higher ending balances due to capitalization
    for (let i = 0; i < 5; i++) {
      expect(op.schedules.debtByTranche.TL.endBal[i]).toBeGreaterThan(oc.schedules.debtByTranche.TL.endBal[i] - 1e-6);
    }
  });
});

describe("LBO Engine - Revolver mechanics and minCash", () => {
  it("draws revolver to maintain minCash and pays down with sweep", () => {
    const inputs = {
      entryEV: 600,
      years: 3,
      tranches: [
        { name: "TL", opening: 300, rate: 0.08, amortSchedule: "none" },
        { name: "Revolver", opening: 0, rate: 0.0, amortSchedule: "none", revolver: { max: 50, rate: 0.06, commitmentFee: 0.01, sweepFirst: true } }
      ],
      minCash: 15,
      sweep: true,
      taxRate: 0.25,
      exitMultiple: 6,
      ebitda: [40, 30, 45],
      capex: [20, 25, 20],
      deltaNWC: [5, 5, 5]
    };
    const out = lbo(inputs);
    // Ending cash should be at least minCash
    out.cashflows.endingCash.forEach(c => expect(c).toBeGreaterThanOrEqual(15 - 1e-6));
    // Revolver may draw then paydown; ensure draw or paydown activity observed
    const draws = out.schedules.revolver?.draws || [0,0,0];
    const paydowns = out.schedules.revolver?.paydowns || [0,0,0];
    const sumDraws = draws.reduce((a,b)=>a+b,0);
    const sumPay = paydowns.reduce((a,b)=>a+b,0);
    expect(sumDraws + sumPay).toBeGreaterThan(0);
  });
});

describe("LBO Engine - Covenants and returns", () => {
  it("computes leverage and interest coverage; produces MOIC and IRR", () => {
    const inputs = {
      entryEV: 1200,
      years: 5,
      tranches: [
        { name: "TL A", opening: 500, rate: 0.07, amortSchedule: "straight", amortPctPerPeriod: 0.2 },
        { name: "TL B", opening: 200, rate: 0.09, amortSchedule: "none", PIK: false }
      ],
      minCash: 25,
      sweep: true,
      taxRate: 0.25,
      exitMultiple: 9,
      ebitda: [150, 160, 170, 180, 190],
      capex: [30, 30, 30, 30, 30],
      deltaNWC: [5, 5, 5, 5, 5]
    };
    const out = lbo(inputs);
    // Reasonable ranges
    out.covenants.leverage.forEach(L => expect(Number.isFinite(L)).toBe(true));
    out.covenants.interestCoverage.forEach(IC => expect(Number.isFinite(IC)).toBe(true));
    expect(out.returns.MOIC).toBeGreaterThan(0);
    expect(Number.isFinite(out.returns.IRR)).toBe(true);
  });
});

describe("LBO Engine - Sensitivity helper", () => {
  it("produces grid with correct shapes and monotonic effect on leverage scalar", () => {
    const base = {
      entryEV: 900,
      years: 5,
      tranches: [{ name: "TL", opening: 450, rate: 0.08, amortSchedule: "none" }],
      minCash: 20,
      sweep: true,
      taxRate: 0.25,
      exitMultiple: 8,
      ebitda: [120, 125, 130, 135, 140],
      capex: 20,
      deltaNWC: 0
    };
    const grid = computeGrid(base, { leverageScalars: [0.8, 1.0, 1.2], exitMultiples: [7, 8, 9] }, (o) => o.returns.MOIC);
    expect(grid.x.length).toBe(3);
    expect(grid.y.length).toBe(3);
    expect(grid.z.length).toBe(3);
    // monotonic in exit multiple for fixed leverage: MOIC should increase with higher multiple
    for (let i = 0; i < grid.z.length; i++) {
      expect(grid.z[i][0]).toBeLessThanOrEqual(grid.z[i][1] + 1e-6);
      expect(grid.z[i][1]).toBeLessThanOrEqual(grid.z[i][2] + 1e-6);
    }
  });
});
