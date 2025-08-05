import React, { useMemo, useState, useEffect } from "react";

/**
 * InsightPanel
 * Adds a reusable WACC × g sensitivity example wired to the valuation-core and threads audit runId.
 * Non-destructive: existing exports preserved; new section is self-contained and feature-flagged.
 */

const FEATURE_SENSITIVITY = true;

function SensitivityTable({ axisX, axisY, matrix, labels }) {
  return (
    <div className="overflow-auto">
      <table className="min-w-full">
        <thead>
          <tr>
            <th className="px-4 py-3 text-left bg-gray-100/70 dark:bg-gray-700/70 font-semibold text-gray-800 dark:text-gray-200 text-xs">
              {labels.yLabel} \\ {labels.xLabel}
            </th>
            {axisX.map((x, i) => (
              <th key={`x-${i}`} className="px-4 py-3 bg-gray-100/70 dark:bg-gray-700/70 text-right font-semibold text-gray-800 dark:text-gray-200 text-xs">
                {(x * 100).toFixed(1)}%
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {axisY.map((y, yi) => (
            <tr key={`row-${yi}`} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors duration-200">
              <th className="px-4 py-3 bg-gray-50/50 dark:bg-gray-800/50 text-left font-semibold text-gray-800 dark:text-gray-200 text-xs border-r border-gray-200/50 dark:border-gray-700/50">
                {(y * 100).toFixed(1)}%
              </th>
              {matrix[yi].map((val, xi) => (
                <td key={`cell-${yi}-${xi}`} className="px-4 py-3 text-right font-mono text-sm text-gray-900 dark:text-white border-t border-gray-200/30 dark:border-gray-700/30">
                  {val.toLocaleString()}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function InsightPanel(props) {
  const [showSensitivity, setShowSensitivity] = useState(false);
  const [lastRunId, setLastRunId] = useState(null);
  const [Finance, setFinance] = useState(null);
  const [financeLoading, setFinanceLoading] = useState(true);

  useEffect(() => {
    async function loadFinanceModules() {
      if (!FEATURE_SENSITIVITY) {
        setFinanceLoading(false);
        return;
      }

      try {
        const [sensitivityGrid, terminalValue, policy, auditLog, scenarioStore] = await Promise.all([
          import("../finance/valuation-core/sensitivityGrid.js").catch(() => null),
          import("../finance/valuation-core/terminalValue.js").catch(() => null),
          import("../finance/valuation-core/policy.js").catch(() => null),
          import("../finance/audit/auditLog.js").catch(() => null),
          import("../finance/scenarios/scenarioStore.js").catch(() => null)
        ]);
        
        if (sensitivityGrid && terminalValue && policy && auditLog && scenarioStore) {
          setFinance({ ...sensitivityGrid, ...terminalValue, ...policy, ...auditLog, ...scenarioStore });
        } else {
          console.warn("Some finance modules not available for sensitivity analysis");
          setFinance(null);
        }
      } catch (e) {
        console.debug("Finance core not available:", e);
        setFinance(null);
      } finally {
        setFinanceLoading(false);
      }
    }
    
    loadFinanceModules();
  }, []);

  const sensitivity = useMemo(() => {
    if (!FEATURE_SENSITIVITY || !Finance) return null;

    const { linspace, buildWaccGGrid } = Finance;
    const { gordonGrowthTV } = Finance;
    const { makePolicy, formatCurrency } = Finance;
    const { beginRun, logEvent, endRun } = Finance;
    const { scenarioPresets, applyScenario } = Finance;

    // Scenario presets (bull/base/bear) to demonstrate reproducible inputs.
    const { base } = scenarioPresets({
      baseWacc: 0.09,
      baseG: 0.025
    });

    const baseInputs = {
      precision: { display: 0, internal: 8 },
      currencyScale: "M",
      midYear: true,
      cashFlows: [10, 12, 14, 16, 18].map((x) => x * 1_000_000),
      fcfN1: 20 * 1_000_000
    };

    const applied = applyScenario(baseInputs, base);

    const policy = makePolicy({
      precision: applied.precision,
      date: { midYearConvention: applied.midYear },
      currencyScale: applied.currencyScale
    });

    const axisWacc = linspace(applied.wacc - 0.02, applied.wacc + 0.02, 5);
    const axisG = linspace(Math.max(0, applied.g - 0.01), applied.g + 0.01, 4);

    // Audit begin
    let runId = null;
    try {
      const begin = beginRun({
        module: "valuation-core/sensitivity",
        inputs: {
          axisWacc,
          axisG,
          cashFlows: applied.cashFlows.length,
          fcfN1: applied.fcfN1,
          policy: { midYear: policy.date.midYearConvention, scale: policy.currencyScale }
        }
      });
      runId = begin.runId;
      setLastRunId(runId);
    } catch {
      // audit optional
    }

    const grid = buildWaccGGrid({
      axisWacc,
      axisG,
      cashFlows: applied.cashFlows,
      buildTerminal: (g) => gordonGrowthTV({ fcfN1: applied.fcfN1, wacc: applied.wacc, g, policy }),
      policy,
      postProcess: (ev) => {
        const { value } = formatCurrency(ev, policy.currencyScale, 0);
        return value;
      }
    });

    try {
      if (runId) {
        logEvent(runId, "gridGenerated", {
          points: grid.matrix.length * grid.matrix[0].length,
          labels: grid.labels
        });
        endRun(runId, { status: "ok", summary: { waccRange: [axisWacc[0], axisWacc.at(-1)], gRange: [axisG[0], axisG.at(-1)] } });
      }
    } catch {
      // audit optional
    }

    return { ...grid, policy, runId };
  }, [showSensitivity, Finance]);

  return (
    <div className="space-y-6">
      {/* Preserve original panel content */}
      {props.children}

      {/* Enhanced WACC × g sensitivity panel */}
      {FEATURE_SENSITIVITY && Finance && (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 shadow-soft hover:shadow-medium transition-all duration-200">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">
                  Valuation Sensitivity
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  WACC × Growth Rate Analysis
                </p>
              </div>
              <div className="flex items-center gap-3">
                {lastRunId && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-800/50 px-2 py-1 rounded-md font-mono" title="Audit run identifier">
                    {lastRunId}
                  </div>
                )}
                <button
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-all duration-200 hover:scale-105"
                  onClick={() => setShowSensitivity((s) => !s)}
                  aria-pressed={showSensitivity}
                >
                  {showSensitivity ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {showSensitivity && sensitivity && (
              <div className="mt-6 pt-4 border-t border-gray-200/50 dark:border-gray-700/50 animate-in slide-in-from-top-2 duration-300">
                <div className="mb-4 p-4 bg-blue-50/50 dark:bg-blue-900/20 rounded-xl border border-blue-200/50 dark:border-blue-800/50">
                  <p className="text-sm text-blue-800 dark:text-blue-200 font-medium">
                    Enterprise Value Analysis
                  </p>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                    Matrix values in millions. Inputs derived from Base Case scenario with audit trail.
                  </p>
                </div>
                <div className="bg-gray-50/50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
                  <SensitivityTable
                    axisX={sensitivity.axisX}
                    axisY={sensitivity.axisY}
                    matrix={sensitivity.matrix}
                    labels={sensitivity.labels}
                  />
                </div>
              </div>
            )}
            {!Finance && (
              <div className="mt-6 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="text-center py-6 bg-red-50/50 dark:bg-red-900/20 rounded-xl border border-red-200/50 dark:border-red-800/50">
                  <p className="text-sm text-red-800 dark:text-red-200 font-medium">
                    Finance Core Unavailable
                  </p>
                  <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                    Ensure valuation modules are present to enable sensitivity analysis.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
