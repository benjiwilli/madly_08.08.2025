import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";

/**
 * SynergyAnalysisEngine
 * Strategic and operational synergy identification and quantification.
 * Models revenue and cost synergies with phasing, realization, and risk haircut.
 */

const DEFAULT_SYNERGIES = {
  revenue: [
    { id: "cross_sell", name: "Cross-sell into Buyer Accounts", baseAmount: 6_000_000, realizationPct: 0.6, rampMonths: 12, startMonth: 1, riskHaircutPct: 0.1 },
    { id: "pricing_harmonization", name: "Pricing Harmonization", baseAmount: 3_500_000, realizationPct: 0.5, rampMonths: 9, startMonth: 2, riskHaircutPct: 0.15 },
  ],
  cost: [
    { id: "procurement", name: "Procurement Consolidation", baseAmount: 2_800_000, realizationPct: 0.8, rampMonths: 6, startMonth: 1, riskHaircutPct: 0.05 },
    { id: "it_overlap", name: "IT Overlap Reduction", baseAmount: 1_900_000, realizationPct: 0.7, rampMonths: 12, startMonth: 3, riskHaircutPct: 0.1 },
    { id: "ganda", name: "G&A Streamlining", baseAmount: 2_200_000, realizationPct: 0.75, rampMonths: 12, startMonth: 1, riskHaircutPct: 0.1 },
  ],
};

export default function SynergyAnalysisEngine({ horizonMonths = 24, discountRate = 0.12, className = "" }) {
  const [revSyn, setRevSyn] = useState(DEFAULT_SYNERGIES.revenue);
  const [costSyn, setCostSyn] = useState(DEFAULT_SYNERGIES.cost);

  const monthly = useMemo(() => {
    const months = Array.from({ length: horizonMonths }, (_, i) => i + 1);
    return months.map((m) => {
      const revenue = revSyn.reduce((sum, s) => sum + monthlyValue(s, m), 0);
      const cost = costSyn.reduce((sum, s) => sum + monthlyValue(s, m), 0);
      const net = revenue + cost; // cost synergy modeled as positive savings
      return { month: m, revenue, cost, net };
    });
  }, [revSyn, costSyn, horizonMonths]);

  const totals = useMemo(() => {
    const cumulative = monthly.reduce(
      (acc, m, idx) => {
        acc.revenue += m.revenue;
        acc.cost += m.cost;
        acc.net += m.net;
        const t = idx + 1;
        acc.npv += m.net / Math.pow(1 + discountRate / 12, t);
        return acc;
      },
      { revenue: 0, cost: 0, net: 0, npv: 0 }
    );
    const annualizedRunRate = monthly.slice(-12).reduce((a, m) => a + m.net, 0);
    return { cumulative, annualizedRunRate };
  }, [monthly, discountRate]);

  return (
    <section className={["space-y-4", className].join(" ")} aria-labelledby="synergy-analysis-engine-heading">
      <header>
        <h3 id="synergy-analysis-engine-heading" className="text-lg font-semibold text-foreground dark:text-white">
          Synergy Analysis Engine
        </h3>
        <p className="text-sm text-muted-foreground dark:text-gray-400">
          Quantify revenue and cost synergies with phasing, realization and risk haircuts.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Summary</h4>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground dark:text-gray-400">Cumulative Revenue Synergies</dt>
              <dd className="font-semibold">${Math.round(monthly.reduce((a, m) => a + m.revenue, 0)).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground dark:text-gray-400">Cumulative Cost Synergies</dt>
              <dd className="font-semibold">${Math.round(monthly.reduce((a, m) => a + m.cost, 0)).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between border-t pt-2">
              <dt className="text-foreground dark:text-gray-300">Cumulative Net Synergies</dt>
              <dd className="font-bold text-success dark:text-green-400">${Math.round(totals.cumulative.net).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-foreground dark:text-gray-300">NPV (monthly discounted)</dt>
              <dd className="font-bold">${Math.round(totals.cumulative.npv).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-foreground dark:text-gray-300">Run-rate (last 12m)</dt>
              <dd className="font-bold">${Math.round(totals.annualizedRunRate).toLocaleString()}</dd>
            </div>
          </dl>
        </div>

        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Revenue Synergies</h4>
          <div className="max-h-64 overflow-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-left text-muted-foreground dark:text-gray-400">
                  <th className="px-2 py-1">Initiative</th>
                  <th className="px-2 py-1">Base</th>
                  <th className="px-2 py-1">Realization</th>
                  <th className="px-2 py-1">Ramp (m)</th>
                  <th className="px-2 py-1">Start (m)</th>
                  <th className="px-2 py-1">Haircut</th>
                </tr>
              </thead>
              <tbody>
                {revSyn.map((s) => (
                  <tr key={s.id} className="border-t border-gray-100 dark:border-gray-700">
                    <td className="px-2 py-1">{s.name}</td>
                    <td className="px-2 py-1">${(s.baseAmount || 0).toLocaleString()}</td>
                    <td className="px-2 py-1">{Math.round((s.realizationPct || 0) * 100)}%</td>
                    <td className="px-2 py-1">{s.rampMonths}m</td>
                    <td className="px-2 py-1">M{s.startMonth}</td>
                    <td className="px-2 py-1">{Math.round((s.riskHaircutPct || 0) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h4 className="text-sm font-medium mb-3">Cost Synergies</h4>
          <div className="max-h-64 overflow-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-left text-muted-foreground dark:text-gray-400">
                  <th className="px-2 py-1">Initiative</th>
                  <th className="px-2 py-1">Base</th>
                  <th className="px-2 py-1">Realization</th>
                  <th className="px-2 py-1">Ramp (m)</th>
                  <th className="px-2 py-1">Start (m)</th>
                  <th className="px-2 py-1">Haircut</th>
                </tr>
              </thead>
              <tbody>
                {costSyn.map((s) => (
                  <tr key={s.id} className="border-t border-gray-100 dark:border-gray-700">
                    <td className="px-2 py-1">{s.name}</td>
                    <td className="px-2 py-1">${(s.baseAmount || 0).toLocaleString()}</td>
                    <td className="px-2 py-1">{Math.round((s.realizationPct || 0) * 100)}%</td>
                    <td className="px-2 py-1">{s.rampMonths}m</td>
                    <td className="px-2 py-1">M{s.startMonth}</td>
                    <td className="px-2 py-1">{Math.round((s.riskHaircutPct || 0) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="p-4 border border-border dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        <h4 className="text-sm font-medium mb-3">Monthly Net Synergies (first 12 months)</h4>
        <div className="max-h-64 overflow-auto">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="text-left text-muted-foreground dark:text-gray-400">
                <th className="px-2 py-1">Month</th>
                <th className="px-2 py-1">Revenue</th>
                <th className="px-2 py-1">Cost</th>
                <th className="px-2 py-1">Net</th>
              </tr>
            </thead>
            <tbody>
              {monthly.slice(0, 12).map((m) => (
                <tr key={m.month} className="border-t border-gray-100 dark:border-gray-700">
                  <td className="px-2 py-1">{m.month}</td>
                  <td className="px-2 py-1">${Math.round(m.revenue).toLocaleString()}</td>
                  <td className="px-2 py-1">${Math.round(m.cost).toLocaleString()}</td>
                  <td className="px-2 py-1 font-medium">${Math.round(m.net).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function monthlyValue(s, month) {
  if (month < s.startMonth) return 0;
  const rel = s.realizationPct ?? 0;
  const haircut = 1 - (s.riskHaircutPct ?? 0);
  const maxMonthly = (s.baseAmount || 0) * rel * haircut / 12;
  const rampLen = Math.max(1, s.rampMonths || 1);
  const t = month - s.startMonth + 1;
  const rampFactor = Math.min(1, t / rampLen);
  return maxMonthly * rampFactor;
}

SynergyAnalysisEngine.propTypes = {
  horizonMonths: PropTypes.number,
  discountRate: PropTypes.number,
  className: PropTypes.string,
};
