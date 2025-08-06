import React, { useMemo, useState } from "react";
import { runLBO } from "../../../utils/advancedValuationModels";
import { toEnginePercent } from "../../../utils/valuation/units";

// Lightweight inline bar chart for waterfall segments without external deps
function MiniStackedBars({ periods, segments, colors }) {
  // segments: array of { key, values[] }, values positive outflows; display stacked per period
  if (!periods?.length || !segments?.length) return null;
  const totals = periods.map((_, i) =>
    segments.reduce((s, seg) => s + Math.max(0, seg.values[i] || 0), 0)
  );
  const max = Math.max(...totals, 1);
  return (
    <div className="space-y-1">
      {periods.map((p, i) => {
        let acc = 0;
        return (
          <div key={p} className="flex items-center gap-2">
            <div className="text-xs w-8">Y{p}</div>
            <div className="flex-1 h-3 rounded bg-gray-200 dark:bg-gray-800 overflow-hidden">
              <div className="w-full h-full relative">
                {segments.map((seg, idx) => {
                  const val = Math.max(0, seg.values[i] || 0);
                  const widthPct = (val / max) * 100;
                  const leftPct = (acc / max) * 100;
                  acc += val;
                  return (
                    <div
                      key={seg.key}
                      title={`${seg.key}: ${val.toFixed(0)}`}
                      style={{
                        position: "absolute",
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                        top: 0,
                        bottom: 0,
                        background: colors[idx % colors.length],
                      }}
                    />
                  );
                })}
              </div>
            </div>
            <div className="text-xs w-16 text-right">{totals[i].toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-3 mt-2">
        {segments.map((s, idx) => (
          <div key={s.key} className="flex items-center gap-2 text-xs">
            <span className="inline-block w-3 h-3 rounded" style={{ background: colors[idx % colors.length] }} />
            <span>{s.key}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Section({ title, tooltip, children }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        {tooltip ? <span className="text-xs text-muted-foreground opacity-70">({tooltip})</span> : null}
      </div>
      <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg border border-border dark:border-gray-700 p-4">
        {children}
      </div>
    </div>
  );
}

function NumberInput({ label, value, onChange, step = 1, min, max, suffix, tooltip, ariaLabel }) {
  const handleChange = (e) => {
    const raw = e.target.value;
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      onChange(NaN);
      return;
    }
    let n = Number(raw);
    if (!Number.isFinite(n)) n = 0;
    if (typeof min === 'number') n = Math.max(min, n);
    if (typeof max === 'number') n = Math.min(max, n);
    onChange(n);
  };
  return (
    <label className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {tooltip ? <span className="text-xs text-muted-foreground">({tooltip})</span> : null}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          aria-label={ariaLabel || label}
          value={Number.isFinite(value) ? value : ''}
          step={step}
          min={min}
          max={max}
          className="flex-1 px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          onChange={handleChange}
        />
        {suffix ? <span className="text-sm text-muted-foreground whitespace-nowrap">{suffix}</span> : null}
      </div>
    </label>
  );
}

function Checkbox({ label, checked, onChange, tooltip }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 w-4 h-4 text-primary bg-muted border-border rounded focus:ring-blue-500 focus:ring-2"
      />
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {tooltip ? <span className="text-xs text-muted-foreground">{tooltip}</span> : null}
      </div>
    </label>
  );
}

function TrancheEditor({ tranche, onChange }) {
  const update = (patch) => onChange({ ...tranche, ...patch });
  return (
    <div className="p-3 mb-3 rounded border border-border dark:border-gray-700">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {/* Name should be a text input to avoid numeric parsing warnings */}
        <label className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">Name</span>
          </div>
          <input
            type="text"
            aria-label="Tranche name"
            value={tranche.name || ''}
            className="flex-1 px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onChange={(e) => update({ name: e.target.value })}
          />
        </label>
        <NumberInput label="Opening" value={tranche.opening} onChange={(v) => update({ opening: v })} step={10} tooltip="Principal at t0" />
        <NumberInput label="Rate (%)" value={tranche.ratePct} onChange={(v) => update({ ratePct: v })} step={0.1} suffix="%" tooltip="Annual cash or PIK rate" />
        <label className="flex items-center gap-2 text-sm">
          <span className="w-48">Amortization</span>
          <select
            className="px-2 py-1 border rounded bg-white dark:bg-gray-800"
            aria-label="Amortization schedule"
            value={tranche.amortSchedule || 'none'}
            onChange={(e) => update({ amortSchedule: e.target.value })}
          >
            <option value="none">None</option>
            <option value="straight">Straight</option>
            <option value="custom">Custom</option>
          </select>
        </label>
        {tranche.amortSchedule === "straight" ? (
          <NumberInput
            label="Amort % per period"
            value={tranche.amortPctPerPeriodPct}
            onChange={(v) => update({ amortPctPerPeriodPct: v })}
            step={1}
            suffix="%"
            tooltip="Percent of original opening per year"
          />
        ) : null}
        <Checkbox label="PIK" checked={tranche.PIK} onChange={(v) => update({ PIK: v })} tooltip="Capitalize interest" />
        <Checkbox label="Cash-pay" checked={tranche.cashPay} onChange={(v) => update({ cashPay: v })} tooltip="Pay interest in cash" />
        <NumberInput label="Rate floor (%)" value={tranche.rateFloorPct || 0} onChange={(v) => update({ rateFloorPct: v })} step={0.1} suffix="%" />
      </div>
      <div className="mt-2">
        <details>
          <summary className="cursor-pointer text-sm opacity-80">Revolver (optional)</summary>
          <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
            <NumberInput label="Max" value={tranche.revolver?.max || 0} onChange={(v) => update({ revolver: { ...(tranche.revolver || {}), max: v } })} step={5} tooltip="Max draw capacity" />
            <NumberInput label="Rate (%)" value={tranche.revolver?.ratePct || 0} onChange={(v) => update({ revolver: { ...(tranche.revolver || {}), ratePct: v } })} step={0.1} suffix="%" />
            <NumberInput label="Commitment fee (%)" value={tranche.revolver?.commitmentFeePct || 0} onChange={(v) => update({ revolver: { ...(tranche.revolver || {}), commitmentFeePct: v } })} step={0.1} suffix="%" tooltip="On undrawn balance" />
            <Checkbox label="Sweep first" checked={tranche.revolver?.sweepFirst || false} onChange={(v) => update({ revolver: { ...(tranche.revolver || {}), sweepFirst: v } })} tooltip="Use excess cash to pay revolver before term debt" />
          </div>
        </details>
      </div>
    </div>
  );
}

function TrancheTable({ outputs }) {
  if (!outputs) return null;
  const { periods, debtByTranche, revolver } = outputs.schedules;
  const trancheNames = Object.keys(debtByTranche);
  return (
    <div className="overflow-x-auto">
      <table className="text-xs table-auto border-collapse">
        <thead>
          <tr>
            <th className="px-2 py-1 text-left">Tranche</th>
            {periods.map((p) => (
              <th key={p} className="px-2 py-1 text-right">EndBal Y{p}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {trancheNames.map((name) => (
            <tr key={name}>
              <td className="px-2 py-1 font-semibold">{name}</td>
              {periods.map((_, i) => (
                <td key={i} className="px-2 py-1 text-right">{fmt(debtByTranche[name].endBal[i])}</td>
              ))}
            </tr>
          ))}
          {revolver ? (
            <tr>
              <td className="px-2 py-1 font-semibold">Revolver</td>
              {periods.map((_, i) => (
                <td key={i} className="px-2 py-1 text-right">{fmt(revolver.endBal[i])}</td>
              ))}
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

function CovenantsPanel({ outputs }) {
  if (!outputs) return null;
  const cov = outputs.covenants;
  const periods = outputs.schedules.periods;
  return (
    <div className="overflow-x-auto">
      <table className="text-xs table-auto border-collapse">
        <thead>
          <tr>
            <th className="px-2 py-1 text-left">Metric</th>
            {periods.map((p) => <th key={p} className="px-2 py-1 text-right">Y{p}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="px-2 py-1 font-semibold">Leverage (NetDebt/EBITDA)</td>
            {cov.leverage.map((v, i) => {
              const breach = cov.leverageBreach?.[i];
              const headroom = cov.leverageHeadroom?.[i];
              return (
                <td key={i} className={`px-2 py-1 text-right ${breach ? "text-destructive font-semibold" : ""}`}>
                  {v.toFixed(2)}x {headroom != null ? <span className="opacity-70">({headroom.toFixed(2)} headroom)</span> : null}
                </td>
              );
            })}
          </tr>
          <tr>
            <td className="px-2 py-1 font-semibold">Interest Coverage (EBITDA/Cash Interest)</td>
            {cov.interestCoverage.map((v, i) => {
              const breach = cov.interestCoverageBreach?.[i];
              const headroom = cov.interestCoverageHeadroom?.[i];
              return (
                <td key={i} className={`px-2 py-1 text-right ${breach ? "text-destructive font-semibold" : ""}`}>
                  {v.toFixed(2)}x {headroom != null ? <span className="opacity-70">({headroom.toFixed(2)} headroom)</span> : null}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function ReturnsPanel({ outputs }) {
  if (!outputs) return null;
  const r = outputs.returns;
  return (
    <div className="flex gap-6 text-sm">
      <div>
        <div className="opacity-70">MOIC</div>
        <div className="text-xl font-semibold">{r.MOIC.toFixed(2)}x</div>
      </div>
      <div>
        <div className="opacity-70">IRR</div>
        <div className="text-xl font-semibold">{(r.IRR * 100).toFixed(1)}%</div>
      </div>
    </div>
  );
}

export default function LBOPanel() {
  // default scenario
  const [years, setYears] = useState(5);
  const [entryEV, setEntryEV] = useState(1000);
  const [exitMultiple, setExitMultiple] = useState(8);
  const [exitYear, setExitYear] = useState(5);
  const [minCash, setMinCash] = useState(20);
  const [taxRatePct, setTaxRatePct] = useState(25);
  const [sweep, setSweep] = useState(true);
  const [equityDistribution, setEquityDistribution] = useState(false);
  const [ebitdaY1, setEbitdaY1] = useState(120);
  const [ebitdaStep, setEbitdaStep] = useState(5);
  const [capex, setCapex] = useState(20);

  const [covMaxLev, setCovMaxLev] = useState(6.0);
  const [covMinIC, setCovMinIC] = useState(2.0);

  const [tranches, setTranches] = useState(() => ([
    {
      name: "Term Loan",
      opening: 600,
      ratePct: 8.0,
      rateFloorPct: 0,
      amortSchedule: "straight",
      amortPctPerPeriodPct: 20,
      PIK: false,
      cashPay: true,
      revolver: { max: 0, ratePct: 6, commitmentFeePct: 0.5, sweepFirst: true }
    },
    {
      name: "Revolver",
      opening: 0,
      ratePct: 0,
      amortSchedule: "none",
      PIK: false,
      cashPay: true,
      revolver: { max: 50, ratePct: 6, commitmentFeePct: 1.0, sweepFirst: true }
    }
  ]));

  const inputs = useMemo(() => {
    const ebitda = Array.from({ length: years }, (_, i) => ebitdaY1 + i * ebitdaStep);
    const engineTranches = tranches.map(t => ({
      name: t.name,
      opening: t.opening,
      rate: toEnginePercent(t.ratePct || 0),
      amortSchedule: t.amortSchedule,
      amortPctPerPeriod: toEnginePercent(t.amortPctPerPeriodPct || 0),
      customAmort: undefined,
      PIK: t.PIK,
      cashPay: t.cashPay,
      rateFloor: toEnginePercent(t.rateFloorPct || 0),
      revolver: t.revolver && t.revolver.max > 0 ? {
        max: t.revolver.max,
        rate: toEnginePercent(t.revolver.ratePct || 0),
        commitmentFee: toEnginePercent(t.revolver.commitmentFeePct || 0),
        sweepFirst: !!t.revolver.sweepFirst
      } : undefined
    }));
    // Covenant arrays uniform across years from single inputs (simple polish)
    const covLimits = {
      maxLeverage: Array(years).fill(covMaxLev),
      minInterestCoverage: Array(years).fill(covMinIC)
    };
    return {
      entryEV,
      years,
      tranches: engineTranches,
      fees: 0,
      minCash,
      sweep,
      taxRate: toEnginePercent(taxRatePct),
      exitMultiple,
      exitYear,
      ebitda,
      capex: Array(years).fill(capex),
      deltaNWC: Array(years).fill(0),
      otherCashItems: Array(years).fill(0),
      equityDistribution,
      covenantLimits: covLimits
    };
  }, [entryEV, years, tranches, minCash, sweep, taxRatePct, exitMultiple, exitYear, ebitdaY1, ebitdaStep, capex, equityDistribution, covMaxLev, covMinIC]);

  const outputs = useMemo(() => {
    try {
      return runLBO(inputs);
    } catch (e) {
      console.error("LBO run error", e);
      return null;
    }
  }, [inputs]);

  const updateTranche = (idx, patch) => {
    setTranches(prev => prev.map((t, i) => i === idx ? { ...t, ...patch } : t));
  };

  const addTranche = () => {
    setTranches(prev => prev.concat({
      name: `Debt ${prev.length + 1}`,
      opening: 100,
      ratePct: 9.0,
      rateFloorPct: 0,
      amortSchedule: "none",
      amortPctPerPeriodPct: 0,
      PIK: false,
      cashPay: true,
      revolver: { max: 0, ratePct: 6, commitmentFeePct: 0.5, sweepFirst: true }
    }));
  };

  const removeTranche = (idx) => {
    setTranches(prev => prev.filter((_, i) => i !== idx));
  };

  // Defensive guards to avoid runtime errors while data is computing
  const periods = Array.isArray(outputs?.schedules?.periods) ? outputs.schedules.periods : [];
  const wf = outputs?.cashflows?.waterfall || {
    Taxes: periods.map(() => 0),
    CashInterest: periods.map(() => 0),
    Capex: periods.map(() => 0),
    DeltaNWC: periods.map(() => 0),
    MandatoryDebt: periods.map(() => 0),
    OptionalDebt: periods.map(() => 0),
    EquityDist: periods.map(() => 0),
  };

  return (
    <div className="space-y-6">
      {/* Core LBO Parameters - Most important inputs first */}
      <Section
        title="Core Parameters"
        tooltip="Essential LBO model inputs"
      >
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <NumberInput label="Entry EV" value={entryEV} onChange={setEntryEV} step={25} />
            <NumberInput label="Exit multiple (EV/EBITDA)" value={exitMultiple} onChange={setExitMultiple} step={0.5} />
            <NumberInput label="Years" value={years} onChange={(v) => { setYears(v); setExitYear(Math.min(exitYear, v)); }} step={1} min={1} max={15} />
            <NumberInput label="Exit year" value={exitYear} onChange={setExitYear} step={1} min={1} max={years} />
          </div>
          <div className="space-y-4">
            <NumberInput label="EBITDA Y1" value={ebitdaY1} onChange={setEbitdaY1} step={5} />
            <NumberInput label="EBITDA step/yr" value={ebitdaStep} onChange={setEbitdaStep} step={1} />
            <NumberInput label="Capex (annual)" value={capex} onChange={setCapex} step={5} />
            <NumberInput label="Tax rate (%)" value={taxRatePct} onChange={setTaxRatePct} step={0.5} suffix="%" />
          </div>
        </div>
      </Section>

      {/* Cash Management */}
      <Section title="Cash Management" tooltip="Cash flow and distribution settings">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <NumberInput label="Minimum cash" value={minCash} onChange={setMinCash} step={5} tooltip="Floor cash retained each year" />
            <Checkbox label="Enable cash sweep (debt)" checked={sweep} onChange={setSweep} tooltip="Use excess cash to repay debt" />
          </div>
          <div className="space-y-4">
            <Checkbox label="Interim equity distributions" checked={equityDistribution} onChange={setEquityDistribution} tooltip="Distribute residual excess cash to equity after debt service" />
          </div>
        </div>
      </Section>

      {/* Debt Structure */}
      <Section title="Debt Structure" tooltip="Configure term loans and optional revolver with commitment fees.">
        <div className="space-y-4">
          {tranches.map((t, idx) => (
            <div key={idx} className="border border-border dark:border-gray-700 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium text-foreground">{t.name}</h4>
                <button 
                  className="text-xs text-destructive hover:text-destructive px-2 py-1 rounded hover:bg-destructive/5 dark:hover:bg-red-950/50" 
                  onClick={() => removeTranche(idx)}
                >
                  Remove
                </button>
              </div>
              <TrancheEditor tranche={t} onChange={(patch) => updateTranche(idx, patch)} />
            </div>
          ))}
          <button 
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors" 
            onClick={addTranche}
          >
            Add Tranche
          </button>
        </div>
      </Section>

      {/* Covenant Limits */}
      <Section title="Covenant Limits" tooltip="Breach flags and headroom computed per period.">
        <div className="grid grid-cols-2 gap-6">
          <NumberInput label="Max leverage (x)" value={covMaxLev} onChange={setCovMaxLev} step={0.25} />
          <NumberInput label="Min interest coverage (x)" value={covMinIC} onChange={setCovMinIC} step={0.1} />
        </div>
      </Section>

      {/* Results Sections - Only show if we have outputs */}
      {outputs && (
        <>
          <Section title="Returns" tooltip="MOIC and IRR computed from equity contribution, interim distributions (if enabled), and exit proceeds.">
            <ReturnsPanel outputs={outputs} />
          </Section>

          <Section title="Covenants">
            <CovenantsPanel outputs={outputs} />
          </Section>

          <Section title="Cash Waterfall (Stacked)">
            {wf ? (
              <MiniStackedBars
                periods={periods}
                segments={[
                  { key: "Taxes", values: Array.isArray(wf?.Taxes) ? wf.Taxes : periods.map(() => 0) },
                  { key: "Cash Interest", values: Array.isArray(wf?.CashInterest) ? wf.CashInterest : periods.map(() => 0) },
                  { key: "Capex", values: Array.isArray(wf?.Capex) ? wf.Capex : periods.map(() => 0) },
                  { key: "ΔNWC", values: Array.isArray(wf?.DeltaNWC) ? wf.DeltaNWC : periods.map(() => 0) },
                  { key: "Mandatory Debt", values: Array.isArray(wf?.MandatoryDebt) ? wf.MandatoryDebt : periods.map(() => 0) },
                  { key: "Optional Debt", values: Array.isArray(wf?.OptionalDebt) ? wf.OptionalDebt : periods.map(() => 0) },
                  { key: "Equity Dist", values: Array.isArray(wf?.EquityDist) ? wf.EquityDist : periods.map(() => 0) },
                ]}
                colors={["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#06b6d4", "#64748b"]}
              />
            ) : <div className="text-sm opacity-70">No waterfall data</div>}
          </Section>

          <Section title="Debt Balances (End of Period)">
            <TrancheTable outputs={outputs} />
          </Section>

          <Section title="Cash Summary">
            <div className="overflow-x-auto">
              <table className="text-xs table-auto border-collapse w-full">
                <thead>
                  <tr className="border-b border-border dark:border-gray-700">
                    <th className="px-2 py-1 text-left font-medium">Metric</th>
                    {outputs.schedules.periods.map((p) => <th key={p} className="px-2 py-1 text-right font-medium">Y{p}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-2 py-1 font-semibold">EBITDA</td>
                    {(outputs.cashflows?.ebitda || periods.map(() => 0)).map((v, i) => <td key={i} className="px-2 py-1 text-right">{fmt(v)}</td>)}
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-2 py-1 font-semibold">Cash Interest</td>
                    {(outputs.cashflows?.cashInterest || periods.map(() => 0)).map((v, i) => <td key={i} className="px-2 py-1 text-right">{fmt(v)}</td>)}
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-2 py-1 font-semibold">Capex</td>
                    {(outputs.cashflows?.capex || periods.map(() => 0)).map((v, i) => <td key={i} className="px-2 py-1 text-right">{fmt(v)}</td>)}
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-2 py-1 font-semibold">ΔNWC</td>
                    {(outputs.cashflows?.deltaNWC || periods.map(() => 0)).map((v, i) => <td key={i} className="px-2 py-1 text-right">{fmt(v)}</td>)}
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-2 py-1 font-semibold">Mandatory Debt Service</td>
                    {(outputs.cashflows?.mandatoryDebtService || periods.map(() => 0)).map((v, i) => <td key={i} className="px-2 py-1 text-right">{fmt(v)}</td>)}
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-2 py-1 font-semibold">Optional Repay</td>
                    {(outputs.cashflows?.optionalRepay || periods.map(() => 0)).map((v, i) => <td key={i} className="px-2 py-1 text-right">{fmt(v)}</td>)}
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-2 py-1 font-semibold">Equity Distributions</td>
                    {(outputs.cashflows?.equityDistributions || periods.map(() => 0)).map((v, i) => <td key={i} className="px-2 py-1 text-right">{fmt(v)}</td>)}
                  </tr>
                  <tr>
                    <td className="px-2 py-1 font-bold">Ending Cash</td>
                    {(outputs.cashflows?.endingCash || periods.map(() => 0)).map((v, i) => <td key={i} className="px-2 py-1 text-right font-bold">{fmt(v)}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>
        </>
      )}
    </div>
  );
}

function fmt(n) {
  if (n == null || !Number.isFinite(n)) return "-";
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}
