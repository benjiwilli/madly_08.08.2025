/**
 * IC Pack Generator (scaffold)
 * Produces a single JSON payload suitable for downstream PDF/PPT export, bundling:
 *  - Valuation summary (DCF EV, WACC, terminal method)
 *  - Comps summary (median, quartiles, trimmedMean, usedPeers)
 *  - Sensitivity heatmap (WACC × g)
 *  - Audit appendix (runId, assumptions, timestamps)
 *
 * Non-destructive: pure functions return JSON structures. Rendering/export to files can be added later.
 */

import { makePolicy, formatCurrency } from "../valuation-core/policy.js";
import { computeWACC } from "../valuation-core/wacc.js";
import { gordonGrowthTV, exitMultipleTV } from "../valuation-core/terminalValue.js";
import { computeDCF } from "../valuation-core/dcfEngine.js";
import { buildWaccGGrid, linspace } from "../valuation-core/sensitivityGrid.js";
import { summarizeComps } from "../valuation-core/compsEngine.js";
import { beginRun, logEvent, endRun, makeRunId, stableStringify } from "../audit/auditLog.js";

/**
 * @typedef {Object} IcPackInputs
 * @property {{rf:number, beta:number, erp:number, costOfDebt:number, taxRate:number, targetLeverage:number}} market
 * @property {{ cashFlows:number[], terminal:{ type:"gordon", fcfN1:number, g:number } | { type:"exit", metricN:number, multiple:number } }} dcf
 * @property {{ peers:any[], metric:"EV/Revenue"|"EV/EBITDA"|"P/E", sector?:string }} comps
 * @property {{ wacc:[number,number,number], g:[number,number,number] }} sensitivity - [start, end, steps] for each axis
 * @property {{ midYear?:boolean, currencyScale?:"K"|"M"|"MM"|"B"|1, precision?:{ display?:number, internal?:number } }} [policy]
 * @property {{ tags?:Record<string,string> }} [meta]
 */

/**
 * Generate an IC pack payload with valuation summary, comps stats, sensitivity grid, and audit appendix.
 * @param {IcPackInputs} inputs
 */
export function generateIcPack(inputs) {
  const p = makePolicy({
    precision: { display: inputs.policy?.precision?.display ?? 0, internal: inputs.policy?.precision?.internal ?? 8 },
    date: { midYearConvention: inputs.policy?.midYear ?? true },
    currencyScale: inputs.policy?.currencyScale ?? "M"
  });

  const runId = makeRunId({ module: "finance/exports/icPack", inputs: inputs.meta?.tags || {}, ts: new Date().toISOString() });
  try {
    beginRun({ module: "finance/exports/icPack", inputs, tags: inputs.meta?.tags, policy: p });
  } catch {}

  // 1) WACC
  const waccOut = computeWACC({
    rf: inputs.market.rf,
    beta: inputs.market.beta,
    erp: inputs.market.erp,
    costOfDebt: inputs.market.costOfDebt,
    taxRate: inputs.market.taxRate,
    targetLeverage: inputs.market.targetLeverage,
    policy: p
  });

  // 2) Terminal Value
  let terminal;
  if (inputs.dcf.terminal.type === "gordon") {
    terminal = gordonGrowthTV({
      fcfN1: inputs.dcf.terminal.fcfN1,
      wacc: waccOut.wacc,
      g: inputs.dcf.terminal.g,
      policy: p
    });
  } else {
    terminal = exitMultipleTV({
      metricN: inputs.dcf.terminal.metricN,
      multiple: inputs.dcf.terminal.multiple,
      policy: p
    });
  }

  // 3) DCF EV
  const dcfOut = computeDCF({
    cashFlows: inputs.dcf.cashFlows,
    discountRate: waccOut.wacc,
    terminal,
    policy: p
  });

  // 4) Sensitivity heatmap
  const axisWacc = linspace(inputs.sensitivity.wacc[0], inputs.sensitivity.wacc[1], inputs.sensitivity.wacc[2]);
  const axisG = linspace(inputs.sensitivity.g[0], inputs.sensitivity.g[1], inputs.sensitivity.g[2]);

  const grid = buildWaccGGrid({
    axisWacc,
    axisG,
    cashFlows: inputs.dcf.cashFlows,
    buildTerminal: (g) =>
      inputs.dcf.terminal.type === "gordon"
        ? gordonGrowthTV({ fcfN1: inputs.dcf.terminal.fcfN1, wacc: waccOut.wacc, g, policy: p })
        : exitMultipleTV({ metricN: inputs.dcf.terminal.metricN, multiple: inputs.dcf.terminal.multiple, policy: p }),
    policy: p,
    postProcess: (ev) => formatCurrency(ev, p.currencyScale, p.precision.display).value
  });

  // 5) Comps summary
  const compsOut = summarizeComps({
    peers: inputs.comps.peers,
    metric: inputs.comps.metric,
    filters: { sector: inputs.comps.sector, excludeFlags: ["stale", "outlier"], excludeNM: true, excludeNegatives: true },
    trims: { method: "trim", lower: 0.1, upper: 0.9 },
    policy: p
  });

  const fmtEV = formatCurrency(dcfOut.enterpriseValue, p.currencyScale, p.precision.display);
  const fmtPVTV = formatCurrency(dcfOut.pvTerminal, p.currencyScale, p.precision.display);
  const fmtPVSum = formatCurrency(dcfOut.sumPVCashFlows, p.currencyScale, p.precision.display);

  const payload = {
    meta: {
      runId,
      generatedAt: new Date().toISOString(),
      tags: inputs.meta?.tags || {},
      policy: { display: p.precision.display, internal: p.precision.internal, midYear: p.date.midYearConvention, scale: p.currencyScale }
    },
    valuation: {
      dcf: {
        enterpriseValue: { value: fmtEV.value, scale: fmtEV.label },
        pvCashFlows: dcfOut.pvCashFlows.map((v) => formatCurrency(v, p.currencyScale, p.precision.display).value),
        pvTerminal: { value: fmtPVTV.value, scale: fmtPVTV.label },
        sumPVCashFlows: { value: fmtPVSum.value, scale: fmtPVSum.label },
        discountRate: waccOut.wacc,
        terminal: { method: terminal.method, notes: terminal.warnings || [] }
      },
      wacc: {
        wacc: waccOut.wacc,
        ke: waccOut.ke,
        kdPost: waccOut.kdPost,
        weights: waccOut.weights
      }
    },
    comps: {
      metric: inputs.comps.metric,
      sector: inputs.comps.sector || null,
      stats: {
        median: compsOut.median,
        q1: compsOut.q1,
        q3: compsOut.q3,
        trimmedMean: compsOut.trimmedMean,
        mean: compsOut.mean,
        std: compsOut.std
      },
      usedPeers: compsOut.usedPeers
    },
    sensitivity: {
      labels: grid.labels,
      axisWacc: grid.axisX.map((x) => Number((x * 100).toFixed(2))), // percent for display
      axisG: grid.axisY.map((y) => Number((y * 100).toFixed(2))),
      matrix: grid.matrix
    },
    auditAppendix: {
      inputs: JSON.parse(stableStringify(inputs)),
      warnings: terminal.warnings || []
    }
  };

  try {
    logEvent(runId, "icPackBuilt", { ev: payload.valuation.dcf.enterpriseValue, compsPeers: payload.comps.usedPeers.length });
    endRun(runId, { status: "ok" });
  } catch {}

  return payload;
}

export default {
  generateIcPack
};
