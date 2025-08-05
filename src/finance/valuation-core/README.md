Valuation Core (Initial Scaffold)

Overview
This directory centralizes valuation primitives to establish a single source of truth for financial modeling. It introduces policy, WACC, terminal value, DCF, and sensitivity utilities, with data schema validation, scenarios, and an append-only audit log to enable IC-grade workflows.

Modules
- policy.js
  - Centralized rounding, precision, and currency scaling policies. Mid-year convention flag. Helper makePolicy merges overrides with defaults.
- wacc.js
  - computeWACC, costOfEquityCAPM, costOfDebtAfterTax with strict validation and internal precision rounding.
- terminalValue.js
  - gordonGrowthTV and exitMultipleTV with guardrails (max g, min spread), consistency check helper.
- dcfEngine.js
  - computeDCF (supports mid-year), FCFF/FCFE convenience wrappers, terminal value integration.
- sensitivityGrid.js
  - buildGrid generic 2D sweep and buildWaccGGrid specialized for WACC × g DCF matrices.
- ../data/schema.js
  - Lightweight validators (numbers, rates, arrays, DCF/WACC schemas) and validateOrThrow helper.
- ../audit/auditLog.js
  - Deterministic runId, beginRun/logEvent/endRun, stable stringify, and simple sink for persistence.
- ../scenarios/scenarioStore.js
  - Scenario presets (bull/base/bear), deterministic IDs, diffs, cache keys, and applyScenario.

Usage Examples (JS)

/* 1) Compute WACC */
import { computeWACC } from "./wacc.js";
const w = computeWACC({ rf: 0.04, beta: 1.1, erp: 0.05, costOfDebt: 0.06, taxRate: 0.25, targetLeverage: 0.2 });

/* 2) Terminal Value (Gordon) */
import { gordonGrowthTV } from "./terminalValue.js";
const tv = gordonGrowthTV({ fcfN1: 120, wacc: w.wacc, g: 0.025 });

/* 3) DCF with mid-year from policy */
import { computeDCF } from "./dcfEngine.js";
const dcf = computeDCF({ cashFlows: [100, 110, 121], discountRate: w.wacc, terminal: tv });

/* 4) Sensitivity Grid WACC × g */
import { buildWaccGGrid, linspace } from "./sensitivityGrid.js";
const axisWacc = linspace(0.07, 0.11, 5);
const axisG = linspace(0.0, 0.03, 4);
const grid = buildWaccGGrid({
  axisWacc,
  axisG,
  cashFlows: [100, 110, 121, 133],
  buildTerminal: (g) => gordonGrowthTV({ fcfN1: 140, wacc: 0.09, g })
});

/* 5) Schema validation */
import { validateOrThrow, validateWaccSchema } from "../data/schema.js";
validateOrThrow({ rf: 0.04, beta: 1.1, erp: 0.05, costOfDebt: 0.06, taxRate: 0.25 }, validateWaccSchema);

/* 6) Audit log */
import { beginRun, logEvent, endRun } from "../audit/auditLog.js";
const { runId } = beginRun({ module: "valuation-core/example", inputs: { axisWacc, axisG } });
logEvent(runId, "grid", { samples: grid.matrix.length * grid.matrix[0].length });
endRun(runId, { status: "ok" });

Integration Hint
To display a WACC × g sensitivity in InsightPanel or Diligence Hub:
- Import buildWaccGGrid and gordonGrowthTV.
- Generate axis arrays with linspace.
- Render grid.matrix as a heatmap; use grid.labels and policyEcho for formatting.

Testing Guidance
- Add golden dataset parity tests in tests/finance/*.test.js comparing computeDCF outputs to vetted Excel models, asserting absolute and relative tolerances.
- Include rounding and policy coverage (HALF_UP/FLOOR/CEIL) and mid-year toggles.
- Add schema negative tests to ensure friendly error messages on invalid inputs.

Roadmap Next Steps
- compsEngine with peer filtering, trimming, and quartiles
- assumptions registry with versioned diffs
- IC pack exports (PDF/PPT) with embedded runId and metadata
- market data adapters with caching and circuit breakers
