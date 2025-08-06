/**
 * Waterfall Distributor Component - MVP
 * Single-period gross-to-net waterfall:
 * 1) Return of Capital to LPs
 * 2) Preferred Return (hurdle %) to LPs
 * 3) GP Catch-up (percentage of remaining) until GP reaches promote
 * 4) Residual split by carry % (LP/GP)
 * Expenses are deducted from distributable proceeds first.
 */

import React, { useMemo, useState } from 'react';
import { BarChart3, Calculator, DollarSign } from 'lucide-react';

function currency(n) {
  if (Number.isNaN(n) || !isFinite(n)) return '$0';
  return n.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

/**
 * Calculate single-period waterfall distribution.
 * params:
 * - commitments
 * - contributed (capital contributed to date)
 * - proceeds (gross distributable this period before expenses)
 * - expenses (deducted before tiers)
 * - prefRate (annual, percent e.g. 8)
 * - catchUpPct (percent of remaining to GP during catch-up, e.g. 100)
 * - carryPct (GP share of residual after catch-up, e.g. 20; LP gets 80)
 *
 * For MVP we compute preferred return on contributed for one period (no day count).
 */
function calcWaterfall({
  commitments,
  contributed,
  proceeds,
  expenses,
  prefRate,
  catchUpPct,
  carryPct
}) {
  const result = {
    inputs: { commitments, contributed, proceeds, expenses, prefRate, catchUpPct, carryPct },
    tiers: [],
    totals: { toLP: 0, toGP: 0, unallocated: 0, netProceeds: 0 }
  };

  const netProceeds = Math.max(0, proceeds - expenses);
  result.totals.netProceeds = netProceeds;

  let remaining = netProceeds;

  // Tier 1: Return of Capital (to LP)
  const tier1Needed = Math.max(0, contributed); // MVP assumes full contributed needs to be returned
  const tier1Paid = Math.min(remaining, tier1Needed);
  result.tiers.push({ name: 'Return of Capital', toLP: tier1Paid, toGP: 0 });
  result.totals.toLP += tier1Paid;
  remaining -= tier1Paid;

  // Tier 2: Preferred Return (to LP)
  const prefOwed = Math.max(0, (prefRate / 100) * contributed);
  const tier2Paid = Math.min(remaining, prefOwed);
  result.tiers.push({ name: `Preferred Return (${prefRate}%)`, toLP: tier2Paid, toGP: 0 });
  result.totals.toLP += tier2Paid;
  remaining -= tier2Paid;

  // Tier 3: GP Catch-up (to GP)
  // MVP rule: allocate catchUpPct% of remaining to GP until GP reaches promote target.
  // Without multi-period promote target tracking, we implement one-pass allocation.
  let tier3GP = 0;
  if (remaining > 0 && catchUpPct > 0) {
    tier3GP = (catchUpPct / 100) * remaining;
    // Cap at remaining
    tier3GP = Math.min(tier3GP, remaining);
    result.tiers.push({ name: `GP Catch-up (${catchUpPct}%)`, toLP: 0, toGP: tier3GP });
    result.totals.toGP += tier3GP;
    remaining -= tier3GP;
  }

  // Tier 4: Residual split by carry
  if (remaining > 0) {
    const gpShare = (carryPct / 100) * remaining;
    const lpShare = remaining - gpShare;
    result.tiers.push({ name: `Residual Split (LP ${100 - carryPct}% / GP ${carryPct}%)`, toLP: lpShare, toGP: gpShare });
    result.totals.toLP += lpShare;
    result.totals.toGP += gpShare;
    remaining = 0;
  }

  result.totals.unallocated = remaining;

  return result;
}

const WaterfallDistributor = () => {
  const [inputs, setInputs] = useState({
    commitments: 50000000,
    contributed: 20000000,
    proceeds: 12000000,
    expenses: 500000,
    prefRate: 8,      // %
    catchUpPct: 100,  // %
    carryPct: 20      // GP share of residual
  });

  const onChange = (key) => (e) => {
    const v = e.target.value;
    setInputs((prev) => ({ ...prev, [key]: Number(v) }));
  };

  const result = useMemo(() => calcWaterfall(inputs), [inputs]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 size={28} className="text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">Waterfall Distribution Calculator</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Total Commitments</label>
            <input type="number" className="input" value={inputs.commitments} onChange={onChange('commitments')} min={0} step={100000} />
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Contributed Capital</label>
            <input type="number" className="input" value={inputs.contributed} onChange={onChange('contributed')} min={0} step={100000} />
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Distributable Proceeds (Gross)</label>
            <input type="number" className="input" value={inputs.proceeds} onChange={onChange('proceeds')} min={0} step={100000} />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-1">Expenses</label>
            <input type="number" className="input" value={inputs.expenses} onChange={onChange('expenses')} min={0} step={10000} />
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Preferred Return %</label>
            <input type="number" className="input" value={inputs.prefRate} onChange={onChange('prefRate')} min={0} step={0.5} />
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-1">GP Catch-up %</label>
            <input type="number" className="input" value={inputs.catchUpPct} onChange={onChange('catchUpPct')} min={0} max={100} step={5} />
          </div>
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Carry % (GP share of residual)</label>
            <input type="number" className="input" value={inputs.carryPct} onChange={onChange('carryPct')} min={0} max={100} step={1} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-muted/50 rounded-lg p-4 border">
            <h4 className="font-medium text-foreground mb-2">Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Gross Proceeds</span><span className="font-medium">{currency(inputs.proceeds)}</span></div>
              <div className="flex justify-between"><span>Expenses</span><span className="font-medium text-destructive">-{currency(inputs.expenses)}</span></div>
              <div className="flex justify-between border-t pt-2"><span>Net Proceeds</span><span className="font-semibold">{currency(result.totals.netProceeds)}</span></div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-muted/50 rounded-lg p-4 border">
            <h4 className="font-medium text-foreground mb-2">Tier Breakdown</h4>
            <div className="space-y-2">
              {result.tiers.map((t, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-white rounded border">
                  <div className="text-sm font-medium text-foreground">{t.name}</div>
                  <div className="text-sm">
                    <span className="mr-4">LP: <strong>{currency(t.toLP)}</strong></span>
                    <span>GP: <strong>{currency(t.toGP)}</strong></span>
                  </div>
                </div>
              ))}
              {result.tiers.length === 0 && (
                <div className="text-sm text-muted-foreground">No tiers allocated.</div>
              )}
            </div>

            <div className="mt-3 text-sm">
              <div className="flex justify-between"><span>Total to LP</span><span className="font-semibold">{currency(result.totals.toLP)}</span></div>
              <div className="flex justify-between"><span>Total to GP</span><span className="font-semibold">{currency(result.totals.toGP)}</span></div>
              {result.totals.unallocated > 0 && (
                <div className="flex justify-between text-orange-700"><span>Unallocated</span><span className="font-semibold">{currency(result.totals.unallocated)}</span></div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 text-xs text-muted-foreground">
          Assumptions: single period; preferred return computed on contributed capital at stated annual rate; catch-up applied as a percentage of the remaining after pref; residual split by carry. Expenses reduce gross proceeds before tiers.
        </div>
      </div>
    </div>
  );
};

export default WaterfallDistributor;
