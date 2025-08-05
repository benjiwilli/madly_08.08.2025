import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { oneWay, twoWay, tornado } from '../../../utils/valuation/sensitivity';
import { createScenario, listScenarios, updateScenario, deleteScenario, getScenario, diff as diffScenarios } from '../../../utils/valuation/scenarioManager';

/**
 * Minimal integration of Scenario Manager + Sensitivity orchestrators.
 * Assumptions:
 * - props.run(params) deterministically returns engine outputs (LBO/DCFs etc.)
 * - props.baseParams are engine-native units (decimals).
 * - UI percentages must be converted before passing in via toEnginePercent if used in the panel.
 */

function ScenarioToolbar({ baseParams, onLoadScenario }) {
  const [name, setName] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const scenarios = listScenarios();

  const handleSave = () => {
    if (!name) return;
    createScenario(name, baseParams, { from: 'SensitivityPanel' });
    setName('');
  };

  const handleLoad = () => {
    if (!selectedId) return;
    const s = getScenario(selectedId);
    if (s) onLoadScenario(s.params);
  };

  const handleRename = () => {
    if (!selectedId || !name) return;
    updateScenario(selectedId, { name });
    setName('');
  };

  const handleDelete = () => {
    if (!selectedId) return;
    deleteScenario(selectedId);
    setSelectedId('');
  };

  return (
    <div className="flex items-center gap-2 mb-3">
      <label htmlFor="scenario-select" className="sr-only">Select scenario</label>
      <select 
        id="scenario-select"
        className="border px-2 py-1 rounded" 
        value={selectedId} 
        onChange={(e) => setSelectedId(e.target.value)}
        aria-label="Select scenario"
      >
        <option value="">Select scenario</option>
        {scenarios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <label htmlFor="scenario-name-input" className="sr-only">Scenario name</label>
      <input 
        id="scenario-name-input"
        className="border px-2 py-1 rounded" 
        placeholder="Scenario name" 
        value={name} 
        onChange={(e) => setName(e.target.value)}
        aria-label="Scenario name"
      />
      <button 
        className="px-2 py-1 bg-blue-600 text-white rounded" 
        onClick={handleSave}
        aria-label="Save scenario"
      >
        Save
      </button>
      <button 
        className="px-2 py-1 bg-slate-600 text-white rounded" 
        onClick={handleLoad}
        aria-label="Load scenario"
      >
        Load
      </button>
      <button 
        className="px-2 py-1 bg-amber-600 text-white rounded" 
        onClick={handleRename}
        aria-label="Rename scenario"
      >
        Rename
      </button>
      <button 
        className="px-2 py-1 bg-red-600 text-white rounded" 
        onClick={handleDelete}
        aria-label="Delete scenario"
      >
        Delete
      </button>
    </div>
  );
}

ScenarioToolbar.propTypes = {
  baseParams: PropTypes.object.isRequired,
  onLoadScenario: PropTypes.func.isRequired
};

function DiffView({ a, b }) {
  if (!a || !b) return null;
  const d = diffScenarios(a, b);
  const rows = Object.entries(d);

  const renderEntry = (k, v, path = []) => {
    const keyPath = [...path, k].join('.');
    if (v && typeof v === 'object' && !('from' in v) && !('to' in v)) {
      return (
        <div key={keyPath} className="ml-3">
          <div className="font-semibold">{keyPath}</div>
          {Object.entries(v).map(([ck, cv]) => <div key={[...path, k, ck].join('.')}>{renderEntry(ck, cv, [...path, k])}</div>)}
        </div>
      );
    }
    const delta = v.delta;
    const pct = v.pctDelta;
    // Extract nested ternary for better readability
    let cls = 'text-slate-700';
    if (typeof delta === 'number') {
      cls = delta >= 0 ? 'text-green-700' : 'text-red-700';
    }
    return (
      <div key={keyPath} className="grid grid-cols-4 gap-2 items-center ml-3">
        <div className="col-span-1">{keyPath}</div>
        <div className="col-span-1">{String(v.from)}</div>
        <div className="col-span-1">{String(v.to)}</div>
        <div className={`col-span-1 ${cls}`}>{typeof delta === 'number' ? delta.toFixed(4) : '-'}{typeof pct === 'number' ? ` (${(pct * 100).toFixed(2)}%)` : ''}</div>
      </div>
    );
  };

  return (
    <div className="border rounded p-2 my-3">
      <div className="font-bold mb-2">Scenario Diff</div>
      {rows.length === 0 ? <div className="text-slate-500">No differences</div> : rows.map(([k, v]) => <div key={k}>{renderEntry(k, v)}</div>)}
    </div>
  );
}

DiffView.propTypes = {
  a: PropTypes.object,
  b: PropTypes.object
};

export default function SensitivityPanel({ baseParams, run }) {
  const [mode, setMode] = useState('oneway'); // oneway | twoway | tornado
  const [keyX, setKeyX] = useState('exitMultiple');
  const [keyY, setKeyY] = useState('leverage');
  const [valuesX, setValuesX] = useState('6,7,8,9,10');
  const [valuesY, setValuesY] = useState('2,3,4,5');
  const [tornadoKeys, setTornadoKeys] = useState('exitMultiple:6-10,leverage:2-5');

  // For diff UI: compare current base (unsaved) vs selected saved scenario
  const scenarios = listScenarios();
  const [compareId, setCompareId] = useState('');
  const compareScenario = scenarios.find(s => s.id === compareId);
  const currentScenario = useMemo(() => ({ id: 'current', name: 'Current', params: baseParams }), [baseParams]);

  const parseValues = (txt) => txt.split(',').map(s => s.trim()).filter(Boolean).map(Number).filter(n => !Number.isNaN(n));

  const onLoadScenario = (params) => {
    // No direct state mutation here; parent should supply updated baseParams through props in real integration.
    console.warn('Load scenario requested. In full integration, plumb this to workspace state.', params);
  };

  const renderOneWay = () => {
    const xs = parseValues(valuesX);
    const rows = oneWay(baseParams, keyX, xs, run);
    return (
      <div>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border">
            <thead className="bg-slate-100">
              <tr>
                <th className="border px-2 py-1">Value</th>
                <th className="border px-2 py-1">KPI</th>
                <th className="border px-2 py-1">Δ</th>
                <th className="border px-2 py-1">Δ%</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const kpi = r.outputs?.equityValue ?? r.outputs?.IRR ?? r.outputs?.MOIC ?? null;
                return (
                  <tr key={`row-${r.value}-${i}`}>
                    <td className="border px-2 py-1">{String(r.value)}</td>
                    <td className="border px-2 py-1">{kpi !== null ? Number(kpi).toFixed(4) : '-'}</td>
                    <td className="border px-2 py-1">{typeof r.delta === 'number' ? r.delta.toFixed(4) : '-'}</td>
                    <td className="border px-2 py-1">{typeof r.pctDelta === 'number' ? (r.pctDelta * 100).toFixed(2) + '%' : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTwoWay = () => {
    const xs = parseValues(valuesX);
    const ys = parseValues(valuesY);
    const res = twoWay(baseParams, keyX, xs, keyY, ys, run);
    // Remove unused baseKpi variable
    const pick = (o) => (o?.equityValue ?? o?.IRR ?? o?.MOIC ?? null);
    return (
      <div className="overflow-auto">
        <table className="min-w-full text-sm border">
          <thead>
            <tr>
              <th className="border px-2 py-1">{keyY} \ {keyX}</th>
              {res.x.map((vx, i) => <th key={`x-${vx}-${i}`} className="border px-2 py-1">{String(vx)}</th>)}
            </tr>
          </thead>
          <tbody>
            {res.y.map((vy, yi) => (
              <tr key={`y-${vy}-${yi}`}>
                <td className="border px-2 py-1 font-semibold">{String(vy)}</td>
                {res.x.map((vx, xi) => {
                  const out = res.grid[yi][xi];
                  const kpi = pick(out);
                  const d = res.deltaGrid[yi][xi];
                  // Extract nested ternary to improve readability
                  let cls = 'text-slate-700';
                  if (typeof d === 'number') {
                    cls = d >= 0 ? 'text-green-700' : 'text-red-700';
                  }
                  return <td key={`cell-${vx}-${vy}-${xi}`} className={`border px-2 py-1 ${cls}`}>{kpi !== null ? Number(kpi).toFixed(3) : '-'} {typeof d === 'number' ? ` (Δ ${d.toFixed(3)})` : ''}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderTornado = () => {
    // parse "key:min-max" pairs
    const entries = tornadoKeys.split(',').map(s => s.trim()).filter(Boolean);
    /** @type {Record<string, {minus:number, plus:number}>} */
    const ranges = {};
    for (const e of entries) {
      const [k, rest] = e.split(':').map(s => s.trim());
      const [minS, maxS] = (rest || '').split('-').map(s => s.trim());
      const min = Number(minS), max = Number(maxS);
      if (!k || Number.isNaN(min) || Number.isNaN(max)) continue;
      ranges[k] = { minus: min, plus: max };
    }
    const rows = tornado(baseParams, ranges, run);
    return (
      <div className="flex flex-col gap-2">
        {rows.map((r) => {
          const width = Math.min(100, Math.max(5, r.impactAbs != null ? Math.abs(r.impactAbs) : 5));
          // Extract nested ternary for better readability
          let color = 'bg-slate-500';
          if (r.direction === 'positive') {
            color = 'bg-green-600';
          } else if (r.direction === 'negative') {
            color = 'bg-red-600';
          }
          return (
            <div key={r.key} className="flex items-center gap-2">
              <div className="w-40 text-sm">{r.key}</div>
              <div className={`h-4 ${color}`} style={{ width: `${width}%` }} />
              <div className="text-xs text-slate-700">impact {r.impactAbs.toFixed(3)}</div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="p-3 border rounded">
      <div className="flex items-center gap-2 mb-3">
        <label htmlFor="analysis-mode-select" className="sr-only">Analysis mode</label>
        <select 
          id="analysis-mode-select"
          className="border px-2 py-1 rounded" 
          value={mode} 
          onChange={(e) => setMode(e.target.value)}
          aria-label="Select analysis mode"
        >
          <option value="oneway">One-way</option>
          <option value="twoway">Two-way</option>
          <option value="tornado">Tornado</option>
        </select>

        {mode !== 'tornado' ? (
          <>
            <label htmlFor="keyX-input" className="text-sm">Key X</label>
            <input 
              id="keyX-input"
              className="border px-2 py-1 rounded" 
              value={keyX} 
              onChange={(e) => setKeyX(e.target.value)}
              aria-label="Key X parameter"
            />
            {mode === 'twoway' && (
              <>
                <label htmlFor="keyY-input" className="text-sm">Key Y</label>
                <input 
                  id="keyY-input"
                  className="border px-2 py-1 rounded" 
                  value={keyY} 
                  onChange={(e) => setKeyY(e.target.value)}
                  aria-label="Key Y parameter"
                />
              </>
            )}
            <label htmlFor="valuesX-input" className="text-sm">Values X (comma)</label>
            <input 
              id="valuesX-input"
              className="border px-2 py-1 rounded w-56" 
              value={valuesX} 
              onChange={(e) => setValuesX(e.target.value)}
              aria-label="Values for X parameter (comma separated)"
            />
            {mode === 'twoway' && (
              <>
                <label htmlFor="valuesY-input" className="text-sm">Values Y (comma)</label>
                <input 
                  id="valuesY-input"
                  className="border px-2 py-1 rounded w-56" 
                  value={valuesY} 
                  onChange={(e) => setValuesY(e.target.value)}
                  aria-label="Values for Y parameter (comma separated)"
                />
              </>
            )}
          </>
        ) : (
          <>
            <label htmlFor="tornado-keys-input" className="text-sm">Ranges (key:min-max, comma)</label>
            <input 
              id="tornado-keys-input"
              className="border px-2 py-1 rounded w-96" 
              value={tornadoKeys} 
              onChange={(e) => setTornadoKeys(e.target.value)}
              aria-label="Tornado chart ranges (key:min-max, comma separated)"
            />
          </>
        )}
      </div>

      <ScenarioToolbar baseParams={baseParams} onLoadScenario={onLoadScenario} />

      {mode === 'oneway' && renderOneWay()}
      {mode === 'twoway' && renderTwoWay()}
      {mode === 'tornado' && renderTornado()}

      <div className="mt-4">
        <div className="font-semibold mb-1">Compare current params to saved scenario</div>
        <div className="flex items-center gap-2 mb-2">
          <select className="border px-2 py-1 rounded" value={compareId} onChange={(e) => setCompareId(e.target.value)}>
            <option value="">Select scenario to diff</option>
            {scenarios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <DiffView a={currentScenario} b={compareScenario} />
      </div>
    </div>
  );
}

SensitivityPanel.propTypes = {
  baseParams: PropTypes.object.isRequired,
  run: PropTypes.func.isRequired
};
