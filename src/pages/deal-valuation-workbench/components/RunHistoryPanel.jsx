import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { diffRuns, exportRun, importRun } from '../../../utils/valuation/modelRun';

/**
 * Lightweight in-memory run history panel.
 * Expects parent to manage runs array state and provide onReRun callback that
 * calls advancedValuationModels.runValuation with identical inputs/seed.
 */
export default function RunHistoryPanel({
  runs,
  onReRun,
  className = '',
  epsilon = 1e-9,
}) {
  const [selectedIdxA, setSelectedIdxA] = useState(null);
  const [selectedIdxB, setSelectedIdxB] = useState(null);
  const [importError, setImportError] = useState('');

  const selectedA = useMemo(() => (selectedIdxA != null ? runs[selectedIdxA] : null), [runs, selectedIdxA]);
  const selectedB = useMemo(() => (selectedIdxB != null ? runs[selectedIdxB] : null), [runs, selectedIdxB]);

  const diff = useMemo(() => {
    if (!selectedA || !selectedB) return null;
    return diffRuns(selectedA, selectedB, { epsilon });
  }, [selectedA, selectedB, epsilon]);

  const handleExport = (run) => {
    const json = exportRun(run);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `model-run-${run.hash.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (evt) => {
    try {
      setImportError('');
      const file = evt.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const run = importRun(String(reader.result || ''));
          // Delegate to parent to append to history
          if (onReRun) {
            // no-op; parent should expose a separate addRun handler if needed
          }
          // For now emit a DOM event to let parent capture if desired
          const e = new CustomEvent('runHistory:import', { detail: run });
          window.dispatchEvent(e);
        } catch (e) {
          setImportError(`Invalid run JSON: ${e.message}`);
        }
      };
      reader.onerror = () => {
        setImportError('Failed to read file');
      };
      reader.readAsText(file);
      evt.target.value = '';
    } catch (e) {
      setImportError(`Import failed: ${e.message}`);
    }
  };

  const handleReRun = (run) => {
    if (!onReRun) return;
    onReRun({
      engine: run.version?.engineName,
      params: run.inputs,
      options: {
        seed: run.seed ?? null,
        metadata: { ...run.metadata, reproducedFrom: run.hash },
        uiVersion: run.version?.uiVersion,
        libVersion: run.version?.libVersion,
        capture: true,
      },
    });
  };

  const renderDiffList = (list) => {
    if (!list || list.length === 0) {
      return <div className="text-success text-sm">No differences</div>;
    }
    return (
      <ul className="space-y-1 max-h-40 overflow-auto pr-2">
        {list.map((d, idx) => (
          <li key={idx} className="text-xs">
            <span className={
              d.kind === 'added' ? 'text-success' :
              d.kind === 'removed' ? 'text-destructive' :
              'text-warning'
            }>
              [{d.kind}]
            </span>{' '}
            <code className="text-foreground">{d.path}</code>
            {' '}
            {d.detail && d.detail.type === 'number' && (
              <span className="text-muted-foreground">
                Δ={Number(d.detail.diff).toPrecision(6)}
                {d.detail.pctDiff != null ? ` (${(d.detail.pctDiff * 100).toFixed(4)}%)` : ''}
              </span>
            )}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className={`border rounded p-3 bg-white ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-sm">Run History</h3>
        <div className="flex items-center gap-2">
          <label className="text-xs px-2 py-1 border rounded cursor-pointer">
            Import
            <input type="file" accept="application/json" className="hidden" onChange={handleImport} />
          </label>
        </div>
      </div>

      {importError && <div className="text-xs text-destructive mb-2">{importError}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <div className="text-xs font-medium mb-1">Runs</div>
          <ul className="divide-y border rounded max-h-56 overflow-auto">
            {runs.map((r, idx) => (
              <li key={r.hash || r.id || idx} className={`p-2 text-xs ${selectedIdxA === idx ? 'bg-primary/5' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-mono">
                      {String(r.timestamp || '').slice(0, 19).replace('T', ' ')}
                    </div>
                    <div className="text-foreground">
                      {r.version?.engineName}@{r.version?.engineVersion} • seed={r.seed ?? '—'} • {String(r.hash || r.id).slice(0, 10)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="text-primary underline"
                      onClick={() => handleReRun(r)}
                      title="Re-run with identical seed/inputs"
                    >
                      Re-run
                    </button>
                    <button
                      className="text-foreground underline"
                      onClick={() => handleExport(r)}
                      title="Export run JSON"
                    >
                      Export
                    </button>
                    <button
                      className="text-foreground underline"
                      onClick={() => setSelectedIdxA(idx)}
                      title="Select as A for diff"
                    >
                      Select A
                    </button>
                    <button
                      className="text-foreground underline"
                      onClick={() => setSelectedIdxB(idx)}
                      title="Select as B for diff"
                    >
                      Select B
                    </button>
                  </div>
                </div>
              </li>
            ))}
            {runs.length === 0 && (
              <li className="p-2 text-xs text-muted-foreground">No runs yet.</li>
            )}
          </ul>
        </div>

        <div>
          <div className="text-xs font-medium mb-1">Diff</div>
          <div className="text-xs mb-2 text-foreground">
            Compare two selections (A and B). Epsilon={epsilon}.
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="border rounded p-2">
              <div className="font-semibold text-xs mb-1">Inputs</div>
              {diff ? renderDiffList(diff.inputs) : <div className="text-xs text-muted-foreground">Select A and B.</div>}
            </div>
            <div className="border rounded p-2">
              <div className="font-semibold text-xs mb-1">Outputs</div>
              {diff ? renderDiffList(diff.outputs) : <div className="text-xs text-muted-foreground">Select A and B.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

RunHistoryPanel.propTypes = {
  runs: PropTypes.arrayOf(PropTypes.object).isRequired,
  onReRun: PropTypes.func, // ({engine, params, options}) => Promise
  className: PropTypes.string,
  epsilon: PropTypes.number,
};
