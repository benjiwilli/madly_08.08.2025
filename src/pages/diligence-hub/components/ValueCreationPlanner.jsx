import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";

/**
 * ValueCreationPlanner
 * Post-acquisition improvement identification and planning.
 * Provides initiative library, impact estimation, and timeline/cumulative value tracking.
 */

const DEFAULT_INITIATIVES = [
  { id: "pricing", category: "Revenue", name: "Pricing Optimization", impactPctRev: 0.02, cost: 250000, durationMonths: 6, startMonth: 1, risk: "Medium" },
  { id: "upsell", category: "Revenue", name: "Upsell/Cross-sell Program", impactPctRev: 0.015, cost: 150000, durationMonths: 9, startMonth: 2, risk: "Low" },
  { id: "sga", category: "Cost", name: "SG&A Rationalization", impactPctRev: 0.0, impactPctCost: 0.05, cost: 100000, durationMonths: 12, startMonth: 1, risk: "Medium" },
  { id: "cloud", category: "Cost", name: "Cloud Spend Optimization", impactPctRev: 0.0, impactPctCost: 0.03, cost: 80000, durationMonths: 6, startMonth: 3, risk: "Low" },
  { id: "cx", category: "Operational", name: "Customer Success Revamp", impactPctRev: 0.01, cost: 120000, durationMonths: 8, startMonth: 4, risk: "High" },
];

export default function ValueCreationPlanner({ baseRevenue = 120_000_000, baseCostPct = 0.78, className = "" }) {
  const [initiatives, setInitiatives] = useState(DEFAULT_INITIATIVES);
  const [selectedIds, setSelectedIds] = useState(new Set(initiatives.map(i => i.id))); // default: all selected
  const [horizonMonths, setHorizonMonths] = useState(24);

  const selected = useMemo(() => initiatives.filter(i => selectedIds.has(i.id)), [initiatives, selectedIds]);

  const totals = useMemo(() => {
    // Very simplified impact model:
    // Revenue impact = sum(impactPctRev) * baseRevenue prorated by initiative schedule
    // Cost impact = sum(impactPctCost) * (baseRevenue * baseCostPct) prorated
    // Net benefit = revenue uplift + cost savings - program cost
    const monthly = Array.from({ length: horizonMonths }, (_, idx) => {
      const month = idx + 1;
      const rev = baseRevenue / 12;
      const baseCost = (baseRevenue * baseCostPct) / 12;

      let uplift = 0;
      let costSave = 0;
      let programSpend = 0;

      for (const init of selected) {
        const active = month >= init.startMonth && month < init.startMonth + init.durationMonths;
        if (!active) continue;
        const ramp = Math.min(1, (month - init.startMonth + 1) / Math.max(1, Math.ceil(init.durationMonths / 2)));
        if (init.impactPctRev) {
          uplift += rev * init.impactPctRev * ramp;
        }
        if (init.impactPctCost) {
          costSave += baseCost * init.impactPctCost * ramp;
        }
        // Distribute program cost evenly across duration
        programSpend += (init.cost || 0) / Math.max(1, init.durationMonths);
      }

      const net = uplift + costSave - programSpend;
      return { month, rev, baseCost, uplift, costSave, programSpend, net };
    });

    const cumulative = monthly.reduce(
      (acc, m) => {
        acc.uplift += m.uplift;
        acc.costSave += m.costSave;
        acc.programSpend += m.programSpend;
        acc.net += m.net;
        return acc;
      },
      { uplift: 0, costSave: 0, programSpend: 0, net: 0 }
    );

    return { monthly, cumulative };
  }, [selected, baseRevenue, baseCostPct, horizonMonths]);

  const toggle = (id) => {
    setSelectedIds((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const updateHorizon = (e) => {
    const v = Number(e.target.value);
    if (!Number.isNaN(v) && v > 0 && v <= 60) setHorizonMonths(v);
  };

  return (
    <section className={["space-y-4", className].join(" ")} aria-labelledby="value-creation-planner-heading">
      <header>
        <h3 id="value-creation-planner-heading" className="text-lg font-semibold text-foreground dark:text-white">
          Value Creation Planner
        </h3>
        <p className="text-sm text-muted-foreground dark:text-gray-400">
          Identify, prioritize, and quantify post-acquisition improvement initiatives.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium">Initiative Library</h4>
            <div className="flex items-center gap-2 text-xs">
              <label className="text-muted-foreground dark:text-gray-400">Horizon (months)</label>
              <input
                type="number"
                min={3}
                max={60}
                step={1}
                value={horizonMonths}
                onChange={updateHorizon}
                className="w-20 px-2 py-1 rounded border border-border dark:border-gray-600 bg-white dark:bg-gray-900"
              />
            </div>
          </div>
          <div className="space-y-2 max-h-72 overflow-auto">
            {initiatives.map((i) => (
              <label key={i.id} className="flex items-start gap-3 p-2 rounded border border-border dark:border-gray-700">
                <input
                  type="checkbox"
                  checked={selectedIds.has(i.id)}
                  onChange={() => toggle(i.id)}
                  className="mt-1"
                />
                <div className="text-xs">
                  <div className="font-medium text-foreground dark:text-gray-100">{i.name}</div>
                  <div className="text-muted-foreground dark:text-gray-400">
                    Cat: {i.category} • Risk: {i.risk} • Cost: ${(i.cost || 0).toLocaleString()} • Duration: {i.durationMonths}m
                  </div>
                  <div className="text-muted-foreground dark:text-gray-400">
                    Impact: {i.impactPctRev ? `${(i.impactPctRev * 100).toFixed(1)}% Rev` : ""} {i.impactPctCost ? ` ${(i.impactPctCost * 100).toFixed(1)}% Cost` : ""}
                  </div>
                  <div className="text-muted-foreground dark:text-gray-400">Start M{i.startMonth}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Cumulative Impact</h4>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground dark:text-gray-400">Revenue Uplift</dt>
              <dd className="font-semibold">${Math.round(totals.cumulative.uplift).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground dark:text-gray-400">Cost Savings</dt>
              <dd className="font-semibold">${Math.round(totals.cumulative.costSave).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground dark:text-gray-400">Program Spend</dt>
              <dd className="font-semibold">${Math.round(totals.cumulative.programSpend).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between border-t pt-2">
              <dt className="text-foreground dark:text-gray-300">Net Value Creation</dt>
              <dd className="text-success dark:text-green-400 font-bold">${Math.round(totals.cumulative.net).toLocaleString()}</dd>
            </div>
          </dl>
        </div>

        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Monthly Impact (first 12 months)</h4>
          <div className="max-h-64 overflow-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-left text-muted-foreground dark:text-gray-400">
                  <th className="px-2 py-1">Month</th>
                  <th className="px-2 py-1">Uplift</th>
                  <th className="px-2 py-1">Cost Save</th>
                  <th className="px-2 py-1">Spend</th>
                  <th className="px-2 py-1">Net</th>
                </tr>
              </thead>
              <tbody>
                {totals.monthly.slice(0,12).map((m) => (
                  <tr key={m.month} className="border-t border-gray-100 dark:border-gray-700">
                    <td className="px-2 py-1">{m.month}</td>
                    <td className="px-2 py-1">${Math.round(m.uplift).toLocaleString()}</td>
                    <td className="px-2 py-1">${Math.round(m.costSave).toLocaleString()}</td>
                    <td className="px-2 py-1">${Math.round(m.programSpend).toLocaleString()}</td>
                    <td className="px-2 py-1 font-medium">${Math.round(m.net).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

ValueCreationPlanner.propTypes = {
  baseRevenue: PropTypes.number,
  baseCostPct: PropTypes.number,
  className: PropTypes.string,
};
