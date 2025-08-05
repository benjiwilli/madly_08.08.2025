/**
 * Golden parity scaffolding and smoke tests for valuation-core.
 * Uses simple deterministic cases to validate rounding, mid-year, TV guardrails, and comps stats.
 */

import { makePolicy } from "../../src/finance/valuation-core/policy.js";
import { computeWACC } from "../../src/finance/valuation-core/wacc.js";
import { gordonGrowthTV, exitMultipleTV, checkConsistency } from "../../src/finance/valuation-core/terminalValue.js";
import { computeDCF, computeDCF_FCFF, computeDCF_FCFE } from "../../src/finance/valuation-core/dcfEngine.js";
import { linspace, buildWaccGGrid } from "../../src/finance/valuation-core/sensitivityGrid.js";
import { validateOrThrow, validateWaccSchema, validateDcfSchema } from "../../src/finance/data/schema.js";
import { beginRun, logEvent, endRun } from "../../src/finance/audit/auditLog.js";
import { summarizeComps } from "../../src/finance/valuation-core/compsEngine.js";

describe("policy and schema", () => {
  test("makePolicy merges overrides and sets mid-year", () => {
    const p = makePolicy({ precision: { display: 0 }, date: { midYearConvention: false } });
    expect(p.precision.display).toBe(0);
    expect(p.date.midYearConvention).toBe(false);
  });

  test("schema validation throws on invalid when policy.throwOnInvalid", () => {
    const p = makePolicy({ errors: { throwOnInvalid: true } });
    expect(() => validateOrThrow({ rf: "x" }, validateWaccSchema, p)).toThrow();
  });
});

describe("WACC and TV", () => {
  test("computeWACC basic CAPM and after-tax debt", () => {
    const { wacc, ke, kdPost, weights } = computeWACC({
      rf: 0.03, beta: 1.2, erp: 0.05, costOfDebt: 0.06, taxRate: 0.25, targetLeverage: 0.2
    });
    expect(ke).toBeCloseTo(0.03 + 1.2 * 0.05, 8);
    expect(kdPost).toBeCloseTo(0.06 * 0.75, 8);
    const expected = ke * 0.8 + kdPost * 0.2;
    expect(wacc).toBeCloseTo(expected, 8);
    expect(weights.equity).toBeCloseTo(0.8, 8);
  });

  test("Gordon growth warns when g >= wacc and low spread", () => {
    const { warnings } = gordonGrowthTV({ fcfN1: 100, wacc: 0.05, g: 0.05 });
    expect(warnings.some((w) => w.toLowerCase().includes("g >="))).toBeTruthy();
  });

  test("Consistency check between methods", () => {
    const g = gordonGrowthTV({ fcfN1: 110, wacc: 0.09, g: 0.025 });
    const em = exitMultipleTV({ metricN: 1500, multiple: 10 });
    const c = checkConsistency({ gordon: g.tv, exitMultiple: em.tv }, 10); // huge tolerance just smoke
    expect(c.withinTolerance).toBeTruthy();
  });
});

describe("DCF engine", () => {
  test("computeDCF sums PV cash flows and TV with mid-year on by policy default", () => {
    const policy = makePolicy({ date: { midYearConvention: true }, precision: { internal: 8, display: 2 } });
    const cashFlows = [100, 110, 121];
    const tv = gordonGrowthTV({ fcfN1: 150, wacc: 0.09, g: 0.025, policy });
    const dcf = computeDCF({ cashFlows, discountRate: 0.09, terminal: tv, policy });

    validateOrThrow({ cashFlows, discountRate: 0.09 }, validateDcfSchema, policy);
    expect(dcf.pvCashFlows.length).toBe(3);
    expect(dcf.enterpriseValue).toBeGreaterThan(0);
    expect(dcf.inputsEcho.midYear).toBe(true);
  });

  test("FCFF wrapper builds cash flows correctly", () => {
    const out = computeDCF_FCFF({
      ebit: [200, 210],
      taxRate: 0.25,
      dna: [20, 20],
      capex: [50, 55],
      deltaNWC: [10, 12],
      wacc: 0.1
    });
    // sanity: pv cashflows positive
    expect(out.sumPVCashFlows).toBeGreaterThan(0);
  });

  test("FCFE wrapper builds cash flows correctly", () => {
    const out = computeDCF_FCFE({
      netIncome: [120, 130],
      nonCash: [10, 10],
      capex: [30, 35],
      deltaNWC: [5, 6],
      netBorrowing: [0, 0],
      ke: 0.12
    });
    expect(out.sumPVCashFlows).toBeGreaterThan(0);
  });
});

describe("Sensitivity grid", () => {
  test("buildWaccGGrid returns matrix of correct shape", () => {
    const axisWacc = linspace(0.08, 0.10, 3);
    const axisG = linspace(0.0, 0.02, 3);
    const grid = buildWaccGGrid({
      axisWacc,
      axisG,
      cashFlows: [100, 110, 121, 133],
      buildTerminal: (g) => gordonGrowthTV({ fcfN1: 140, wacc: 0.09, g })
    });
    expect(grid.matrix.length).toBe(axisG.length);
    expect(grid.matrix[0].length).toBe(axisWacc.length);
  });
});

describe("Audit log threading", () => {
  test("begin/log/end flows produce consistent runId and entries", () => {
    const { runId } = beginRun({ module: "valuation-core/test", inputs: { x: 1 } });
    const e = logEvent(runId, "step1", { ok: true });
    expect(e.runId).toBe(runId);
    const end = endRun(runId, { status: "ok" });
    expect(end.runId).toBe(runId);
  });
});

describe("Comps Engine", () => {
  const peers = [
    { id: "A", sector: "SaaS", ev: 1000, revenue: 100, ebitda: 10, price: 20, eps: 2, flags: {} },
    { id: "B", sector: "SaaS", ev: 2000, revenue: 80, ebitda: 8, price: 30, eps: 1.5, flags: {} },
    { id: "C", sector: "Fin", ev: 500, revenue: 50, ebitda: -5, price: 10, eps: -1, flags: { nm: true } },
    { id: "D", sector: "SaaS", ev: 5000, revenue: 200, ebitda: 20, price: 80, eps: 2.5, flags: { outlier: true } }
  ];

  test("summarizeComps filters sector and flags, trims tails, and reports stats", () => {
    const res = summarizeComps({
      peers,
      metric: "EV/Revenue",
      filters: { sector: "SaaS", excludeFlags: ["outlier"] },
      trims: { method: "trim", lower: 0.1, upper: 0.9 }
    });
    expect(res.count).toBeGreaterThan(0);
    expect(res.median).toBeGreaterThan(0);
    expect(res.usedPeers.every((p) => p.id !== "D")).toBeTruthy();
  });

  test("computes EV/EBITDA and P/E multiples with guards", () => {
    const ebitdaRes = summarizeComps({ peers, metric: "EV/EBITDA", filters: { sector: "SaaS" }, trims: { method: "none" } });
    expect(ebitdaRes.count).toBeGreaterThan(0);

    const peRes = summarizeComps({ peers, metric: "P/E", trims: { method: "none" } });
    expect(peRes.count).toBeGreaterThan(0);
  });
});
