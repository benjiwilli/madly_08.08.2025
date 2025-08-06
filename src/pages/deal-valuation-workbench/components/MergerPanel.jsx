import React, { useMemo, useState } from 'react';
import { merger as mergerEngine } from '../../../utils/valuation/merger';
import { ppa as ppaEngine } from '../../../utils/valuation/ppa';
import { toUiPercent } from '../../../utils/valuation/units';

/**
 * Deep UI polish for Milestone 6:
 * - Controls: financing mix sliders, issuance discount, debt rate, buybacks, synergies ramp, PPA intangibles
 * - Charts: Accretion/Dilution over time; PPA waterfall; EPS timeline; Pro-forma vs standalone comparison
 * - Tables: Pro-forma summary by period
 *
 * Notes:
 * - Engine expects decimals; UI shows percentages. Use units.js conversions at the boundary.
 * - This panel operates deterministically by recomputing from inputs on each change.
 */

const defaultRamp = (n) => Array(n).fill(0).map((_, i) => Math.min(1, (i + 1) / n));

const defaultCompany = (n) => ({
  projection: {
    revenue: Array(n).fill(200),
    ebitda: Array(n).fill(200 * 0.25),
    depreciation: Array(n).fill(5),
    amortization: Array(n).fill(0),
    interest: Array(n).fill(2),
    capex: Array(n).fill(10),
    taxesPaid: Array(n).fill(0),
    shares: Array(n).fill(100),
    nwcDelta: Array(n).fill(1),
  },
  taxRate: 0.25,
  cash: 100,
  debt: 50,
  sharePrice: 10,
});

const defaultTarget = (n) => ({
  projection: {
    revenue: Array(n).fill(120),
    ebitda: Array(n).fill(120 * 0.22),
    depreciation: Array(n).fill(3),
    amortization: Array(n).fill(0),
    interest: Array(n).fill(1),
    capex: Array(n).fill(6),
    taxesPaid: Array(n).fill(0),
    shares: Array(n).fill(0),
    nwcDelta: Array(n).fill(0.5),
  },
  taxRate: 0.25,
  cash: 20,
  debt: 30,
  sharePrice: 8,
});

const Section = ({ title, children }) => (
  <div className="rounded border border-border bg-white p-4 shadow-sm">
    <h3 className="text-sm font-semibold text-foreground mb-3">{title}</h3>
    {children}
  </div>
);

function Slider({ label, value, onChange, min = 0, max = 1, step = 0.01, format = (v) => `${Math.round(v * 100)}%` }) {
  return (
    <div className="flex items-center gap-3 my-2">
      <div className="w-48 text-xs text-muted-foreground">{label}</div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1"
      />
      <div className="w-16 text-xs text-foreground text-right">{format(value)}</div>
    </div>
  );
}

function NumberInput({ label, value, onChange, step = 0.01, suffix = '', min, max }) {
  return (
    <div className="flex items-center gap-3 my-2">
      <div className="w-48 text-xs text-muted-foreground">{label}</div>
      <input
        type="number"
        className="flex-1 border rounded px-2 py-1 text-sm"
        step={step}
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
      <div className="w-10 text-xs text-muted-foreground">{suffix}</div>
    </div>
  );
}

function Sparkline({ data, color = '#2563eb', height = 48 }) {
  if (!data || data.length === 0) return null;
  const width = 220;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const scaleX = (i) => (i / (data.length - 1)) * (width - 4) + 2;
  const scaleY = (v) => {
    if (max === min) return height / 2;
    return height - ((v - min) / (max - min)) * (height - 6) - 3;
  };
  const path = data.map((v, i) => `${i === 0 ? 'M' : 'L'} ${scaleX(i)} ${scaleY(v)}`).join(' ');
  return (
    <svg width={width} height={height} className="overflow-visible">
      <path d={path} stroke={color} strokeWidth="2" fill="none" />
    </svg>
  );
}

function StackedWaterfall({ items }) {
  // items: [{ label, value, color }]
  const total = items.reduce((s, it) => s + it.value, 0);
  const width = 360;
  const barHeight = 16;
  let x = 0;
  return (
    <div className="space-y-2">
      <div className="text-xs text-muted-foreground">PPA Waterfall</div>
      <svg width={width} height={barHeight}>
        {items.map((it, idx) => {
          const w = total !== 0 ? Math.max(0, (Math.abs(it.value) / Math.abs(total)) * width) : 0;
          const rect = (
            <rect key={idx} x={x} y={0} width={w} height={barHeight} fill={it.color || '#94a3b8'} />
          );
          x += w;
          return rect;
        })}
      </svg>
      <div className="grid grid-cols-3 gap-2">
        {items.map((it, idx) => (
          <div className="text-[11px] text-foreground" key={idx}>
            <span className="inline-block w-2 h-2 mr-1" style={{ background: it.color || '#94a3b8' }} />
            {it.label}: {formatCurrency(it.value)}
          </div>
        ))}
      </div>
    </div>
  );
}

function formatCurrency(v) {
  if (!isFinite(v)) return '-';
  return Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);
}

export default function MergerPanel() {
  const [periods, setPeriods] = useState(6);
  const [acquirer, setAcquirer] = useState(() => defaultCompany(6));
  const [target, setTarget] = useState(() => defaultTarget(6));

  // Financing and structural inputs (engine expects decimals)
  const [purchasePrice, setPurchasePrice] = useState(220);
  const [mix, setMix] = useState({ cashPct: 0.2, debtPct: 0.3, equityPct: 0.5 });
  const [newDebtRate, setNewDebtRate] = useState(0.06);
  const [issuanceDiscount, setIssuanceDiscount] = useState(0.02);
  const [buybacks, setBuybacks] = useState({ count: 5, price: 11 });

  // Synergies and PPA
  const [synergyRevPct, setSynergyRevPct] = useState(0.03);
  const [synergyCostPct, setSynergyCostPct] = useState(0.05);
  const [ramp, setRamp] = useState(defaultRamp(6));
  const [intangibles, setIntangibles] = useState([
    { name: 'Customer', fairValue: 30, amortYears: 5, color: '#22c55e' },
    { name: 'Trademark', fairValue: 10, amortYears: 10, color: '#f59e0b' },
  ]);
  const [deferredTaxRate, setDeferredTaxRate] = useState(0.25);
  const [netAssetsFV, setNetAssetsFV] = useState(160);
  const [ppaPeriods, setPpaPeriods] = useState(6);

  const ppaOut = useMemo(() => {
    return ppaEngine({
      purchasePrice,
      netAssetsFairValue: netAssetsFV,
      intangibles: intangibles.map(({ name, fairValue, amortYears }) => ({ name, fairValue, amortYears })),
      deferredTaxRate,
      periods: ppaPeriods,
    });
  }, [purchasePrice, netAssetsFV, intangibles, deferredTaxRate, ppaPeriods]);

  const mergerOut = useMemo(() => {
    return mergerEngine({
      acquirer,
      target,
      purchasePrice,
      targetNetDebt: 0,
      mix,
      newDebtRate,
      issuanceDiscount,
      commitmentFees: 0,
      buybacks,
      synergies: { revenueSynergyPct: synergyRevPct, costSynergyPct: synergyCostPct, ramp },
      oneOffs: { fees: 0, integrationCosts: Array(periods).fill(0) },
      ppaAmort: { amortization: ppaOut.totalAmortization.slice(0, periods) },
      periods,
      ppaBasisFairValueAssets: netAssetsFV,
      ppaBasisFairValueLiabilities: 0,
      ppaIntangiblesFairValue: intangibles.reduce((s, it) => s + (it.fairValue || 0), 0)
    });
  }, [
    acquirer, target, purchasePrice, mix, newDebtRate, issuanceDiscount, buybacks,
    synergyRevPct, synergyCostPct, ramp, ppaOut, periods, netAssetsFV, intangibles
  ]);

  const eps = mergerOut.proForma.map(p => p.eps);
  const acc = mergerOut.proForma.map(p => p.accretionPct);
  const epsStandalone = useMemo(() => {
    const A = acquirer.projection;
    return A.shares.map((sh, i) => {
      const ebit = (A.ebitda[i] - (A.depreciation[i] || 0) - (A.amortization[i] || 0));
      const ebt = ebit - (A.interest[i] || 0);
      const tax = Math.max(0, ebt * (acquirer.taxRate || 0.25));
      const ni = ebt - tax;
      return sh > 0 ? ni / sh : 0;
    });
  }, [acquirer]);

  const ppaWaterfallItems = useMemo(() => {
    const identifiable = intangibles.reduce((s, it) => s + (it.fairValue || 0), 0);
    const goodwill = ppaOut.bridge.goodwill;
    return [
      { label: 'Net Assets FV', value: netAssetsFV, color: '#60a5fa' },
      { label: 'Identifiable Intangibles', value: identifiable, color: '#22c55e' },
      { label: 'Goodwill', value: goodwill, color: '#a78bfa' },
    ];
  }, [intangibles, ppaOut, netAssetsFV]); // eslint-disable-line react-hooks/exhaustive-deps

  // Controls ensure mix sums to 1
  const updateMix = (key, v) => {
    const next = { ...mix, [key]: v };
    const total = (next.cashPct || 0) + (next.debtPct || 0) + (next.equityPct || 0);
    if (total === 0) return setMix({ cashPct: 0, debtPct: 0, equityPct: 0 });
    // Normalize to sum=1
    setMix({
      cashPct: next.cashPct / total,
      debtPct: next.debtPct / total,
      equityPct: next.equityPct / total,
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Section title="Deal Setup">
          <NumberInput label="Purchase Price" value={purchasePrice} onChange={setPurchasePrice} step={1} suffix="$" />
          <Slider label="Cash %" value={mix.cashPct} onChange={(v) => updateMix('cashPct', v)} />
          <Slider label="Debt %" value={mix.debtPct} onChange={(v) => updateMix('debtPct', v)} />
          <Slider label="Equity %" value={mix.equityPct} onChange={(v) => updateMix('equityPct', v)} />
          <NumberInput label="New Debt Rate" value={newDebtRate} onChange={setNewDebtRate} step={0.005} />
          <NumberInput label="Issuance Discount" value={issuanceDiscount} onChange={setIssuanceDiscount} step={0.005} />
          <NumberInput label="Buyback Shares" value={buybacks.count} onChange={(v) => setBuybacks({ ...buybacks, count: v })} step={1} />
          <NumberInput label="Buyback Price" value={buybacks.price} onChange={(v) => setBuybacks({ ...buybacks, price: v })} step={0.5} />
          <NumberInput label="Periods" value={periods} onChange={(v) => { setPeriods(v); setAcquirer(defaultCompany(v)); setTarget(defaultTarget(v)); setRamp(defaultRamp(v)); setPpaPeriods(v); }} step={1} />
        </Section>

        <Section title="Synergies">
          <Slider label="Revenue Synergy %" value={synergyRevPct} onChange={setSynergyRevPct} />
          <Slider label="Cost Synergy %" value={synergyCostPct} onChange={setSynergyCostPct} />
          <div className="mt-3">
            <div className="text-xs text-muted-foreground mb-1">Ramp (applies over periods)</div>
            <Sparkline data={ramp} color="#10b981" />
          </div>
        </Section>

        <Section title="PPA Setup">
          <NumberInput label="Net Assets FV" value={netAssetsFV} onChange={setNetAssetsFV} step={1} />
          <NumberInput label="Deferred Tax Rate" value={deferredTaxRate} onChange={setDeferredTaxRate} step={0.01} />
          <NumberInput label="PPA Periods" value={ppaPeriods} onChange={setPpaPeriods} step={1} />
          <div className="mt-2 space-y-1">
            <div className="text-xs text-muted-foreground">Identifiable Intangibles</div>
            {intangibles.map((it, idx) => (
              <div className="flex items-center gap-2" key={idx}>
                <input className="w-28 border rounded px-2 py-1 text-xs" value={it.name} onChange={(e) => {
                  const arr = [...intangibles]; arr[idx] = { ...arr[idx], name: e.target.value }; setIntangibles(arr);
                }} />
                <input type="number" className="w-24 border rounded px-2 py-1 text-xs" value={it.fairValue} onChange={(e) => {
                  const arr = [...intangibles]; arr[idx] = { ...arr[idx], fairValue: parseFloat(e.target.value) }; setIntangibles(arr);
                }} />
                <input type="number" className="w-20 border rounded px-2 py-1 text-xs" value={it.amortYears} onChange={(e) => {
                  const arr = [...intangibles]; arr[idx] = { ...arr[idx], amortYears: parseInt(e.target.value || '0', 10) }; setIntangibles(arr);
                }} />
                <input type="color" className="w-8 h-6" value={it.color || '#22c55e'} onChange={(e) => {
                  const arr = [...intangibles]; arr[idx] = { ...arr[idx], color: e.target.value }; setIntangibles(arr);
                }} />
              </div>
            ))}
          </div>
          <div className="mt-3">
            <StackedWaterfall items={[
              { label: 'Net Assets FV', value: netAssetsFV, color: '#60a5fa' },
              { label: 'Identifiable Intangibles', value: intangibles.reduce((s, it) => s + (it.fairValue || 0), 0), color: '#22c55e' },
              { label: 'Goodwill', value: ppaOut.bridge.goodwill, color: '#a78bfa' },
            ]} />
          </div>
        </Section>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Section title="Accretion/Dilution (%)">
          <Sparkline data={acc.map(v => v * 100)} color="#ef4444" />
          <div className="text-[11px] text-muted-foreground">P0→Pn accretion: {Math.round(acc[0] * 100)}% → {Math.round(acc[acc.length - 1] * 100)}%</div>
        </Section>

        <Section title="EPS Timeline (Pro-forma vs Standalone)">
          <div className="flex gap-6">
            <div>
              <div className="text-[11px] text-muted-foreground mb-1">Pro-forma EPS</div>
              <Sparkline data={eps} color="#2563eb" />
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground mb-1">Standalone EPS</div>
              <Sparkline data={epsStandalone} color="#64748b" />
            </div>
          </div>
        </Section>
      </div>

      <Section title="Pro Forma Summary">
        <div className="overflow-auto">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="px-2 py-1">Period</th>
                <th className="px-2 py-1">Revenue</th>
                <th className="px-2 py-1">EBITDA</th>
                <th className="px-2 py-1">D&A</th>
                <th className="px-2 py-1">EBIT</th>
                <th className="px-2 py-1">Interest</th>
                <th className="px-2 py-1">EBT</th>
                <th className="px-2 py-1">Tax</th>
                <th className="px-2 py-1">NI</th>
                <th className="px-2 py-1">FCF</th>
                <th className="px-2 py-1">Shares</th>
                <th className="px-2 py-1">EPS</th>
                <th className="px-2 py-1">Accretion</th>
              </tr>
            </thead>
            <tbody>
              {mergerOut.proForma.map((p, i) => (
                <tr key={i} className="border-t">
                  <td className="px-2 py-1">{i + 1}</td>
                  <td className="px-2 py-1">{formatCurrency(p.revenue)}</td>
                  <td className="px-2 py-1">{formatCurrency(p.ebitda)}</td>
                  <td className="px-2 py-1">{formatCurrency(p.dAndA)}</td>
                  <td className="px-2 py-1">{formatCurrency(p.ebit)}</td>
                  <td className="px-2 py-1">{formatCurrency(p.interest)}</td>
                  <td className="px-2 py-1">{formatCurrency(p.ebt)}</td>
                  <td className="px-2 py-1">{formatCurrency(p.tax)}</td>
                  <td className="px-2 py-1">{formatCurrency(p.netIncome)}</td>
                  <td className="px-2 py-1">{formatCurrency(p.fcf)}</td>
                  <td className="px-2 py-1">{p.shares.toFixed(0)}</td>
                  <td className="px-2 py-1">{p.eps.toFixed(2)}</td>
                  <td className="px-2 py-1">{Math.round(p.accretionPct * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
