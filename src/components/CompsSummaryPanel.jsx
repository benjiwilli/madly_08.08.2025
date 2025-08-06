import React, { useMemo, useState, useEffect } from "react";

/**
 * CompsSummaryPanel
 * Analyst-facing, non-destructive panel to summarize peer multiples with audit runId and CSV export.
 * Uses valuation-core/compsEngine with policy-aware rounding and exclusions reporting.
 */

const FEATURE_COMPS = true;

/**
 * Build a simple CSV string from rows.
 * @param {string[]} headers
 * @param {any[][]} rows
 */
function toCSV(headers, rows) {
  const esc = (v) => {
    const s = String(v ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };
  return [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
}

/**
 * Trigger browser download of a text file.
 * @param {string} filename
 * @param {string} content
 */
function download(filename, content) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.setAttribute("download", filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function CompsSummaryPanel({ peers = [], metric = "EV/Revenue", sector = null, className = "" }) {
  const [expanded, setExpanded] = useState(false);
  const [Finance, setFinance] = useState(null);
  const [financeLoading, setFinanceLoading] = useState(true);

  useEffect(() => {
    async function loadFinanceModules() {
      if (!FEATURE_COMPS) {
        setFinanceLoading(false);
        return;
      }

      try {
        const [compsEngine, policy, auditLog] = await Promise.all([
          import("../finance/valuation-core/compsEngine.js").catch(() => null),
          import("../finance/valuation-core/policy.js").catch(() => null),
          import("../finance/audit/auditLog.js").catch(() => null)
        ]);
        
        if (compsEngine && policy && auditLog) {
          setFinance({ ...compsEngine, ...policy, ...auditLog });
        } else {
          console.warn("Some finance modules not available for comps analysis");
          setFinance(null);
        }
      } catch (e) {
        console.debug("Finance modules not available:", e);
        setFinance(null);
      } finally {
        setFinanceLoading(false);
      }
    }
    
    loadFinanceModules();
  }, []);

  const result = useMemo(() => {
    if (!FEATURE_COMPS || !Finance) return null;
    const { summarizeComps, makePolicy, beginRun, logEvent, endRun } = Finance;

    const policy = makePolicy({
      precision: { display: 2, internal: 8 }
    });

    let runId = null;
    try {
      const begin = beginRun({
        module: "valuation-core/comps-summary",
        inputs: { metric, sector, peerCount: peers.length, policy: { display: policy.precision.display } }
      });
      runId = begin.runId;
    } catch {}

    const res = summarizeComps({
      peers,
      metric,
      filters: { sector: sector || undefined, excludeFlags: ["outlier", "stale"], excludeNM: true, excludeNegatives: true },
      trims: { method: "trim", lower: 0.1, upper: 0.9 },
      policy
    });

    try {
      if (runId) {
        logEvent(runId, "compsSummarized", { used: res.usedPeers.length, count: res.count, metric, sector });
        endRun(runId, { status: "ok", summary: { median: res.median, q1: res.q1, q3: res.q3 } });
      }
    } catch {}

    return { runId, policy, res };
  }, [peers, metric, sector, Finance]);

  if (!FEATURE_COMPS) return null;

  if (financeLoading) {
    return (
      <div className={"border rounded-md p-3 " + className}>
        <h3 className="font-semibold">Comps Summary</h3>
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <p className="text-xs text-gray-600">Loading finance modules...</p>
        </div>
      </div>
    );
  }

  if (!Finance) {
    return (
      <div className={"border rounded-md p-3 " + className}>
        <h3 className="font-semibold">Comps Summary</h3>
        <p className="text-xs text-destructive">Finance valuation core not available.</p>
      </div>
    );
  }

  const { res, runId } = result || {};
  const hasData = !!res && res.count > 0;

  return (
    <div className={"bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 shadow-soft hover:shadow-medium transition-all duration-200 " + className}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">
              Comps Summary
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {metric}{sector ? ` • ${sector}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {runId && (
              <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-800/50 px-2 py-1 rounded-md font-mono">
                {runId}
              </div>
            )}
            <button 
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-all duration-200 hover:scale-105" 
              onClick={() => setExpanded((s) => !s)}
            >
              {expanded ? "Hide" : "Show"}
            </button>
            {hasData && (
              <button
                className="px-4 py-2 text-sm font-medium text-primary hover:text-primary-foreground bg-primary/10 hover:bg-primary rounded-lg transition-all duration-200 hover:scale-105"
                onClick={() => {
                  const headers = ["PeerID", "Multiple"];
                  const rows = res.usedPeers.map((p) => [p.id, p.multiple]);
                  const csv = toCSV(headers, rows);
                  download(`comps-${metric.replace(/\W+/g, "_")}.csv`, csv);
                }}
              >
                Export CSV
              </button>
            )}
          </div>
        </div>

        {expanded && (
          <div className="mt-6 pt-4 border-t border-gray-200/50 dark:border-gray-700/50 animate-in slide-in-from-top-2 duration-300">
            {!hasData ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-600 dark:text-gray-400">No valid peers after filters</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl shadow-subtle">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Median</div>
                    <div className="text-lg font-semibold text-gray-900 dark:text-white mt-1">{res.median}</div>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl shadow-subtle">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Q1</div>
                    <div className="text-lg font-semibold text-gray-900 dark:text-white mt-1">{res.q1}</div>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl shadow-subtle">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Q3</div>
                    <div className="text-lg font-semibold text-gray-900 dark:text-white mt-1">{res.q3}</div>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl shadow-subtle">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Trimmed Mean</div>
                    <div className="text-lg font-semibold text-gray-900 dark:text-white mt-1">{res.trimmedMean}</div>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl shadow-subtle">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Mean</div>
                    <div className="text-lg font-semibold text-gray-900 dark:text-white mt-1">{res.mean}</div>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl shadow-subtle">
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Std Dev</div>
                    <div className="text-lg font-semibold text-gray-900 dark:text-white mt-1">{res.std}</div>
                  </div>
                </div>

                <div className="bg-gray-50/50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
                  <table className="min-w-full">
                    <thead>
                      <tr className="bg-gray-100/50 dark:bg-gray-700/50">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                          Included Peers
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                          Multiple
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {res.usedPeers.map((p, i) => (
                        <tr key={p.id + "-" + i} className="border-t border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors duration-200">
                          <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{p.id}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 dark:text-white text-right font-mono">{p.multiple}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50/30 dark:bg-gray-800/30 px-3 py-2 rounded-lg">
                  <span className="font-medium">Filters applied:</span> sector={sector || "Any"}, excludeFlags=[outlier, stale], excludeNM=true, excludeNegatives=true, trims=10-90%
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
