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
      cls = delta >= 0 ? 'text-success' : 'text-destructive';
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
  const [activeTab, setActiveTab] = useState('one-way');
  const [keyParam, setKeyParam] = useState('exitMultiple');
  const [values, setValues] = useState('6,7,8,9,10');
  const [scenarioName, setScenarioName] = useState('');
  const [selectedScenario, setSelectedScenario] = useState('');

  const parseValues = (txt) => txt.split(',').map(s => s.trim()).filter(Boolean).map(Number).filter(n => !Number.isNaN(n));

  const onLoadScenario = (params) => {
    // Update baseParams with loaded scenario
    Object.assign(baseParams, params);
  };

  const renderOneWay = () => {
    const vals = parseValues(values);
    const results = vals.map(v => {
      const params = { ...baseParams, [keyParam]: v };
      return { value: v, ...run(params) };
    });

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Key Parameter</label>
            <select 
              className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground"
              value={keyParam} 
              onChange={(e) => setKeyParam(e.target.value)}
            >
              <option value="exitMultiple">Exit Multiple</option>
              <option value="entryEV">Entry EV</option>
              <option value="years">Years</option>
              <option value="taxRate">Tax Rate</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Values (comma-separated)</label>
            <input 
              className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground"
              placeholder="6,7,8,9,10" 
              value={values} 
              onChange={(e) => setValues(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg border border-border dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Value</th>
                <th className="px-4 py-2 text-right font-medium">Equity Value</th>
                <th className="px-4 py-2 text-right font-medium">IRR</th>
                <th className="px-4 py-2 text-right font-medium">MOIC</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="px-4 py-2 font-medium">{r.value}</td>
                  <td className="px-4 py-2 text-right">${(r.equityValue || 0).toFixed(0)}</td>
                  <td className="px-4 py-2 text-right">{((r.IRR || 0) * 100).toFixed(1)}%</td>
                  <td className="px-4 py-2 text-right">{(r.MOIC || 0).toFixed(2)}x</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTwoWay = () => {
    const pick = (o) => (o?.equityValue ?? o?.IRR ?? o?.MOIC ?? null);
    const xVals = [6, 7, 8, 9, 10];
    const yVals = [5, 6, 7, 8, 9];
    const xParam = 'exitMultiple';
    const yParam = 'years';

    const results = yVals.map(y => 
      xVals.map(x => {
        const params = { ...baseParams, [xParam]: x, [yParam]: y };
        return { x, y, value: pick(run(params)) };
      })
    );

    return (
      <div className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Two-way sensitivity: {xParam} vs {yParam}
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg border border-border dark:border-gray-700 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 dark:bg-gray-800">
              <tr>
                <th className="px-2 py-1"></th>
                {xVals.map(x => <th key={x} className="px-2 py-1 text-center">{x}</th>)}
              </tr>
            </thead>
            <tbody>
              {results.map((row, i) => (
                <tr key={i} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="px-2 py-1 font-medium">{yVals[i]}</td>
                  {row.map((cell, j) => (
                    <td key={j} className="px-2 py-1 text-center">
                      {cell.value ? cell.value.toFixed(1) : '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTornado = () => {
    const params = ['exitMultiple', 'entryEV', 'years', 'taxRate'];
    const baseResult = run(baseParams);
    const baseValue = baseResult?.equityValue || 0;

    const results = params.map(param => {
      const highParams = { ...baseParams, [param]: baseParams[param] * 1.2 };
      const lowParams = { ...baseParams, [param]: baseParams[param] * 0.8 };
      const highResult = run(highParams);
      const lowResult = run(lowParams);
      const highValue = highResult?.equityValue || 0;
      const lowValue = lowResult?.equityValue || 0;
      const highImpact = ((highValue - baseValue) / baseValue) * 100;
      const lowImpact = ((lowValue - baseValue) / baseValue) * 100;

      return {
        param,
        highImpact,
        lowImpact,
        maxImpact: Math.max(Math.abs(highImpact), Math.abs(lowImpact))
      };
    }).sort((a, b) => b.maxImpact - a.maxImpact);

    return (
      <div className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Impact on Equity Value (±20% parameter change)
        </div>
        <div className="space-y-2">
          {results.map((r, i) => (
            <div key={r.param} className="flex items-center gap-2">
              <div className="w-20 text-xs font-medium">{r.param}</div>
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4 relative">
                <div 
                  className="absolute top-0 bottom-0 bg-primary/50 rounded-full"
                  style={{ 
                    left: '50%', 
                    width: `${Math.abs(r.highImpact)}%`,
                    transform: r.highImpact > 0 ? 'translateX(0)' : 'translateX(-100%)'
                  }}
                />
                <div 
                  className="absolute top-0 bottom-0 bg-destructive/50 rounded-full"
                  style={{ 
                    left: '50%', 
                    width: `${Math.abs(r.lowImpact)}%`,
                    transform: r.lowImpact < 0 ? 'translateX(-100%)' : 'translateX(0)'
                  }}
                />
              </div>
              <div className="w-16 text-xs text-right">
                {r.highImpact > 0 ? '+' : ''}{r.highImpact.toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground mb-2">Sensitivity Analysis</h3>
        <p className="text-sm text-muted-foreground">
          Analyze how changes in key assumptions affect valuation outcomes.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-border dark:border-gray-700 mb-4">
        {[
          { id: 'one-way', label: 'One-Way' },
          { id: 'two-way', label: 'Two-Way' },
          { id: 'tornado', label: 'Tornado' }
        ].map(tab => (
          <button
            key={tab.id}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-blue-500 text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0">
        {activeTab === 'one-way' && renderOneWay()}
        {activeTab === 'two-way' && renderTwoWay()}
        {activeTab === 'tornado' && renderTornado()}
      </div>

      {/* Scenario Management */}
      <div className="mt-6 pt-4 border-t border-border dark:border-gray-700">
        <h4 className="text-sm font-medium text-foreground mb-3">Scenario Management</h4>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <input 
              className="px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground text-sm"
              placeholder="Scenario name" 
              value={scenarioName} 
              onChange={(e) => setScenarioName(e.target.value)}
            />
            <button 
              className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
              onClick={() => {
                if (scenarioName) {
                  createScenario(scenarioName, baseParams, { from: 'SensitivityPanel' });
                  setScenarioName('');
                }
              }}
            >
              Save
            </button>
          </div>
          <select 
            className="w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-foreground text-sm"
            value={selectedScenario} 
            onChange={(e) => setSelectedScenario(e.target.value)}
          >
            <option value="">Select scenario to load</option>
            {listScenarios().map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

SensitivityPanel.propTypes = {
  baseParams: PropTypes.object.isRequired,
  run: PropTypes.func.isRequired
};
