/**
 * Generic sensitivity grid utility for WACC x g (or any two-parameter sweep).
 * Produces a deterministic matrix with policy-based rounding suitable for IC packs and UI heatmaps.
 */

import { round, makePolicy } from "./policy.js";
import { computeDCF } from "./dcfEngine.js"; // Replaced requireShim with direct ESM import

/**
 * @template T
 * @typedef {Object} GridResult
 * @property {number[]} axisX - first dimension (e.g., WACC values)
 * @property {number[]} axisY - second dimension (e.g., g values)
 * @property {T[][]} matrix - matrix[y][x] corresponding to axisY by axisX
 * @property {{xLabel:string,yLabel:string, valueLabel:string}} labels
 * @property {{precision:number}} policyEcho
 */

/**
 * Build an evenly spaced numeric range, inclusive of endpoints.
 * @param {number} start
 * @param {number} end
 * @param {number} steps - number of points (>=2)
 */
export function linspace(start, end, steps) {
  if (steps < 2) throw new Error("linspace: steps must be >= 2");
  const arr = [];
  const inc = (end - start) / (steps - 1);
  for (let i = 0; i < steps; i++) arr.push(start + i * inc);
  return arr;
}

/**
 * Build a 2D sensitivity grid for any engine function f(x, y).
 * @template T
 * @param {Object} args
 * @param {number[]} args.axisX - values for the first dimension (e.g., WACC)
 * @param {number[]} args.axisY - values for the second dimension (e.g., g)
 * @param {(x:number, y:number) => T} args.engineFn - function evaluated at each (x,y)
 * @param {{xLabel?:string,yLabel?:string,valueLabel?:string}} [args.labels]
 * @param {ReturnType<typeof makePolicy>} [args.policy]
 * @returns {GridResult<T>}
 */
export function buildGrid({ axisX, axisY, engineFn, labels, policy }) {
  if (!Array.isArray(axisX) || axisX.length === 0) throw new Error("buildGrid: axisX must be a non-empty array");
  if (!Array.isArray(axisY) || axisY.length === 0) throw new Error("buildGrid: axisY must be a non-empty array");
  if (typeof engineFn !== "function") throw new Error("buildGrid: engineFn must be a function");

  const p = makePolicy(policy);
  const matrix = axisY.map((yv) =>
    axisX.map((xv) => engineFn(xv, yv))
  );

  return {
    axisX,
    axisY,
    matrix,
    labels: {
      xLabel: labels?.xLabel ?? "WACC",
      yLabel: labels?.yLabel ?? "g",
      valueLabel: labels?.valueLabel ?? "Enterprise Value"
    },
    policyEcho: { precision: p.precision.display }
  };
}

/**
 * Convenience: WACC x g grid for DCF using a base cash flow schedule and terminal value function.
 * engineFn computes EV at each (wacc, g).
 *
 * @param {Object} args
 * @param {number[]} args.axisWacc
 * @param {number[]} args.axisG
 * @param {number[]} args.cashFlows - base period free cash flows
 * @param {(g:number) => { tv: number, method: string }} args.buildTerminal - function returning TV object for given g
 * @param {boolean} [args.midYear]
 * @param {(ev:number)=>number} [args.postProcess] - e.g., rounding or scaling
 * @param {ReturnType<typeof makePolicy>} [args.policy]
 * @returns {GridResult<number>}
 */
export function buildWaccGGrid({
  axisWacc,
  axisG,
  cashFlows,
  buildTerminal,
  midYear,
  postProcess,
  policy
}) {
  const p = makePolicy(policy);

  const engineFn = (wacc, g) => {
    const terminal = buildTerminal(g);
    const result = computeDCF({
      cashFlows,
      discountRate: wacc,
      terminal,
      midYear,
      mode: "FCFF",
      policy: p
    });
    const ev = result.enterpriseValue;
    return typeof postProcess === "function"
      ? postProcess(ev)
      : round(ev, p.precision.display);
  };

  return buildGrid({
    axisX: axisWacc,
    axisY: axisG,
    engineFn,
    labels: { xLabel: "WACC", yLabel: "Terminal Growth g", valueLabel: "EV" },
    policy: p
  });
}

export default {
  linspace,
  buildGrid,
  buildWaccGGrid
};
