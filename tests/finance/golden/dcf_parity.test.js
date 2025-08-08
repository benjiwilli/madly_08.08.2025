/* @jest-environment node */
/**
 * Golden parity tests for DCF using curated JSON cases.
 * Ensures pinned policy (rounding, mid-year) yields EV within abs/rel tolerances against vetted targets.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { makePolicy } from "../../../src/finance/valuation-core/policy.js";
import { gordonGrowthTV, exitMultipleTV } from "../../../src/finance/valuation-core/terminalValue.js";
import { computeDCF } from "../../../src/finance/valuation-core/dcfEngine.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadCases() {
  const p = path.resolve(__dirname, "./dcf_parity_cases.json");
  const raw = fs.readFileSync(p, "utf-8");
  return JSON.parse(raw).cases;
}

function withinTolerance(actual, expected, { abs, rel }) {
  const absDiff = Math.abs(actual - expected);
  const relDiff = expected !== 0 ? absDiff / Math.abs(expected) : 0;
  return absDiff <= abs || relDiff <= rel;
}

describe("Golden Parity • DCF", () => {
  const cases = loadCases();

  for (const c of cases) {
    test(`case: ${c.id} — ${c.description}`, () => {
      const policy = makePolicy(c.policy || {});
      let terminal;
      if (c.terminal?.type === "gordon") {
        terminal = gordonGrowthTV({
          fcfN1: c.terminal.fcfN1,
          wacc: c.discountRate,
          g: c.terminal.g,
          policy
        });
      } else if (c.terminal?.type === "exit") {
        terminal = exitMultipleTV({
          metricN: c.terminal.metricN,
          multiple: c.terminal.multiple,
          policy
        });
      } else {
        terminal = { tv: 0, method: "none" };
      }

      const out = computeDCF({
        cashFlows: c.cashFlows,
        discountRate: c.discountRate,
        terminal,
        policy
      });

      const tol = c.expected.tolerances;
      expect(withinTolerance(out.enterpriseValue, c.expected.enterpriseValue, tol)).toBeTruthy();
      expect(withinTolerance(out.sumPVCashFlows, c.expected.sumPVCashFlows, tol)).toBeTruthy();
      expect(withinTolerance(out.pvTerminal, c.expected.pvTerminal, tol)).toBeTruthy();
    });
  }
});
