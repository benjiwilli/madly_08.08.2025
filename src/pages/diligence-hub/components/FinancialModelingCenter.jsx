import React, { useMemo, useState, useEffect } from "react";
import PropTypes from "prop-types";

/**
 * FinancialModelingCenter
 * Advanced modeling and projections: multi-scenario, sensitivity hooks, and WACC-driven outputs.
 * This is a scaffold wired to existing valuation-core modules if present (lazy optional).
 */

const FEATURE_VALUATION_CORE = true;

export default function FinancialModelingCenter({ dealId, peers, className = "" }) {
  const [valuationCore, setValuationCore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assumptions, setAssumptions] = useState({
    baseRevenue: 120_000_000,
    growth: 0.15,
    margin: 0.22,
    taxRate: 0.25,
    capexPct: 0.04,
    nwcPct: 0.02,
    terminalGrowth: 0.03,
    leverage: 0.2,
    costOfDebt: 0.06,
    beta: 1.1,
    erp: 0.05,
    rf: 0.04
  });

  useEffect(() => {
    let mounted = true;
    async function loadCore() {
      if (!FEATURE_VALUATION_CORE) {
        setLoading(false);
        return;
      }
      try {
        const [wacc, policy] = await Promise.all([
          import("../../../finance/valuation-core/wacc.js").catch(() => null),
          import("../../../finance/valuation-core/policy.js").catch(() => null)
        ]);
        if (mounted && wacc && policy) {
          setValuationCore({ ...wacc, ...policy });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadCore();
    return () => { mounted = false; };
  }, []);

  const policy = useMemo(() => {
    if (!valuationCore?.makePolicy) return null;
    return valuationCore.makePolicy({ precision: { display: 4, internal: 8 } });
  }, [valuationCore]);

  const waccOut = useMemo(() => {
    if (!valuationCore?.computeWACC || !policy) return null;
    return valuationCore.computeWACC({
      rf: assumptions.rf,
      beta: assumptions.beta,
      erp: assumptions.erp,
      costOfDebt: assumptions.costOfDebt,
      taxRate: assumptions.taxRate,
      targetLeverage: assumptions.leverage,
      policy
    });
  }, [valuationCore, policy, assumptions]);

  // Simple 5-year projection model placeholder
  const projection = useMemo(() => {
    const years = 5;
    const rows = [];
    let rev = assumptions.baseRevenue;
    for (let y = 1; y <= years; y++) {
      rev = rev * (1 + assumptions.growth);
      const ebit = rev * assumptions.margin;
      const tax = ebit * assumptions.taxRate;
      const nopat = ebit - tax;
      const capex = rev * assumptions.capexPct;
      const nwc = rev * assumptions.nwcPct;
      const fcf = nopat - capex - nwc;
      rows.push({ year: y, revenue: rev, ebit, nopat, capex, nwc, fcf });
    }
    return rows;
  }, [assumptions]);

  const dcf = useMemo(() => {
    if (!waccOut) return null;
    const r = waccOut.wacc; // discount rate
    const discounted = projection.map((row, idx) => row.fcf / Math.pow(1 + r, idx + 1));
    const tvYear = projection.length;
    const terminal = (projection[projection.length - 1].fcf * (1 + assumptions.terminalGrowth)) / (r - assumptions.terminalGrowth);
    const terminalPV = terminal / Math.pow(1 + r, tvYear);
    const ev = discounted.reduce((a, b) => a + b, 0) + terminalPV;
    return { discounted, terminal, terminalPV, ev, r };
  }, [projection, waccOut, assumptions.terminalGrowth]);

  const update = (key) => (e) => {
    const val = Number(e.target.value);
    if (!Number.isNaN(val)) {
      setAssumptions((s) => ({ ...s, [key]: val }));
    }
  };

  return (
    <section className={["space-y-4", className].join(" ")} aria-labelledby="financial-modeling-center-heading">
      <header>
        <h3 id="financial-modeling-center-heading" className="text-lg font-semibold text-foreground dark:text-white">
          Financial Modeling Center
        </h3>
        <p className="text-sm text-muted-foreground dark:text-gray-400">Deal: {dealId}. Multi-scenario projections with DCF scaffold.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Key Assumptions</h4>
          <div className="space-y-3">
            {[
              ["Base Revenue", "baseRevenue"],
              ["Growth", "growth"],
              ["EBIT Margin", "margin"],
              ["Tax Rate", "taxRate"],
              ["Capex % of Rev", "capexPct"],
              ["NWC % of Rev", "nwcPct"],
              ["Terminal Growth", "terminalGrowth"],
              ["Leverage", "leverage"],
              ["Cost of Debt", "costOfDebt"],
              ["Beta", "beta"],
              ["ERP", "erp"],
              ["Risk-free", "rf"],
            ].map(([label, key]) => (
              <div key={key} className="flex items-center justify-between gap-3">
                <label className="text-xs text-muted-foreground dark:text-gray-400">{label}</label>
                <input
                  type="number"
                  step={key.includes("baseRevenue") ? "100000" : "0.001"}
                  value={assumptions[key]}
                  onChange={update(key)}
                  className="w-40 px-2 py-1 text-sm rounded border border-border dark:border-gray-600 bg-white dark:bg-gray-900"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">WACC Summary</h4>
          {loading && (
            <div className="text-sm text-muted-foreground dark:text-gray-400">Loading valuation core...</div>
          )}
          {!loading && !waccOut && (
            <div className="text-xs text-amber-700 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-2 rounded">
              Valuation core not available. Using inputs only.
            </div>
          )}
          {waccOut && (
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-xs text-muted-foreground dark:text-gray-400">Ke</dt>
                <dd className="text-sm font-semibold">{(waccOut.ke * 100).toFixed(2)}%</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-xs text-muted-foreground dark:text-gray-400">Kd (post)</dt>
                <dd className="text-sm font-semibold">{(waccOut.kdPost * 100).toFixed(2)}%</dd>
              </div>
              <div className="flex justify-between border-t pt-2">
                <dt className="text-xs text-foreground dark:text-gray-300">WACC</dt>
                <dd className="text-sm font-bold">{(waccOut.wacc * 100).toFixed(2)}%</dd>
              </div>
            </dl>
          )}
        </div>

        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">DCF Summary</h4>
          {!dcf ? (
            <p className="text-sm text-muted-foreground dark:text-gray-400">Provide WACC inputs to compute DCF.</p>
          ) : (
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-xs text-muted-foreground dark:text-gray-400">Discount Rate</dt>
                <dd className="text-sm font-semibold">{(dcf.r * 100).toFixed(2)}%</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-xs text-muted-foreground dark:text-gray-400">Terminal Value (nominal)</dt>
                <dd className="text-sm font-semibold">{dcf.terminal.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between border-t pt-2">
                <dt className="text-xs text-foreground dark:text-gray-300">Enterprise Value (PV)</dt>
                <dd className="text-sm font-bold">{dcf.ev.toLocaleString()}</dd>
              </div>
            </dl>
          )}
        </div>
      </div>

      <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        <h4 className="text-sm font-medium mb-3">5-Year Projection (Summary)</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground dark:text-gray-400">
                <th className="px-2 py-1">Year</th>
                <th className="px-2 py-1">Revenue</th>
                <th className="px-2 py-1">EBIT</th>
                <th className="px-2 py-1">NOPAT</th>
                <th className="px-2 py-1">CapEx</th>
                <th className="px-2 py-1">NWC</th>
                <th className="px-2 py-1">FCF</th>
              </tr>
            </thead>
            <tbody>
              {projection.map((r) => (
                <tr key={r.year} className="border-t border-gray-100 dark:border-gray-700">
                  <td className="px-2 py-1">{r.year}</td>
                  <td className="px-2 py-1">{Math.round(r.revenue).toLocaleString()}</td>
                  <td className="px-2 py-1">{Math.round(r.ebit).toLocaleString()}</td>
                  <td className="px-2 py-1">{Math.round(r.nopat).toLocaleString()}</td>
                  <td className="px-2 py-1">{Math.round(r.capex).toLocaleString()}</td>
                  <td className="px-2 py-1">{Math.round(r.nwc).toLocaleString()}</td>
                  <td className="px-2 py-1 font-medium">{Math.round(r.fcf).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

FinancialModelingCenter.propTypes = {
  dealId: PropTypes.string.isRequired,
  peers: PropTypes.array,
  className: PropTypes.string
};
