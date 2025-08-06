import React, { useMemo, useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import Icon from '../../../components/AppIcon';
import LBOPanel from './LBOPanel';
import SensitivityPanel from './SensitivityPanel';
import ComparableAnalysis from './ComparableAnalysis';
import AdvancedDCFBuilder from './AdvancedDCFBuilder';
import RunHistoryPanel from './RunHistoryPanel';
import MergerPanel from './MergerPanel';
import { runLBOEngine } from '../../../utils/advancedValuationModels';

/**
 * ValuationWorkspace
 * Adds a Comparable Analysis tab wired with mock datasets to demonstrate comps/precedents engines.
 * Engine units are used throughout (decimals, base quantities).
 */

const DEFAULT_LBO_PARAMS = {
  // Example base params for LBO tab; keep in engine units (decimals)
  entryEV: 1000,
  fees: 20,
  minCash: 25,
  sweep: true,
  taxRate: 0.25,
  years: 5,
  exitMultiple: 8,
  tranches: []
};

// Light mock datasets for ComparableAnalysis demo (engine-native numbers)
const MOCK_COMPS = [
  { id: 'COMP1', asOf: '2025-01-01', EV: 1500, equityValue: 1000, revenue_LTM: 600, EBITDA_LTM: 240, EBIT_LTM: 180, NI_LTM: 90, FCF_LTM: 60, revenue_NTM: 660, EBITDA_NTM: 264, sector: 'Software', qualityWeight: 0.9, sizeWeight: 1.0 },
  { id: 'COMP2', asOf: '2025-01-01', EV: 2200, equityValue: 1400, revenue_LTM: 900, EBITDA_LTM: 360, EBIT_LTM: 280, NI_LTM: 130, FCF_LTM: 85, revenue_NTM: 990, EBITDA_NTM: 396, sector: 'Software', qualityWeight: 0.95, sizeWeight: 0.9 },
  { id: 'COMP3', asOf: '2025-01-01', EV: 1200, equityValue: 800, revenue_LTM: 500, EBITDA_LTM: 180, EBIT_LTM: 150, NI_LTM: 70, FCF_LTM: 45, revenue_NTM: 550, EBITDA_NTM: 200, sector: 'Fintech', qualityWeight: 0.85, sizeWeight: 0.95 }
];

const MOCK_PRECEDENTS = [
  { id: 'TX1', announceDate: '2024-05-01', EV: 1800, revenue_LTM: 700, EBITDA_LTM: 250, premiumToClose: 0.25, synergiesPct: 0.1, targetSector: 'Software', control: true },
  { id: 'TX2', announceDate: '2023-11-15', EV: 1600, revenue_LTM: 650, EBITDA_LTM: 230, premiumToClose: 0.2, synergiesPct: 0.05, targetSector: 'Fintech', control: true },
  { id: 'TX3', announceDate: '2023-07-10', EV: 2100, revenue_LTM: 800, EBITDA_LTM: 280, premiumToClose: 0.18, synergiesPct: 0.0, targetSector: 'Software', control: true }
];

const tabs = [
  { id: 'LBO', label: 'LBO Analysis', icon: 'Calculator' },
  { id: 'Sensitivity', label: 'Sensitivity', icon: 'BarChart3' },
  { id: 'Comparable Analysis', label: 'Comps', icon: 'TrendingUp' },
  { id: 'Monte Carlo (DCF)', label: 'Monte Carlo', icon: 'Activity' },
  { id: 'Merger Model', label: 'Merger', icon: 'GitMerge' },
];

const Tabs = React.memo(function Tabs({ active, onChange }) {
  return (
    <div className="border-b border-border mb-6" role="tablist" aria-label="Valuation analysis tabs">
      <div className="flex gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-md transition-all whitespace-nowrap ${
              active === tab.id
                ? 'bg-background text-primary border-b-2 border-primary -mb-px'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
            onClick={() => onChange(tab.id)}
            role="tab"
            aria-selected={active === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            id={`tab-${tab.id}`}
          >
            <Icon name={tab.icon} size={14} aria-hidden="true" />
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
});

Tabs.propTypes = {
  active: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired
};

function ValuationWorkspace() {
  const [activeTab, setActiveTab] = useState('LBO');
  const [lboParams, setLboParams] = useState(DEFAULT_LBO_PARAMS);
  const [runs, setRuns] = useState([]);

  // Memoized tab change handler
  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
  }, []);

  // Memoized LBO params change handler  
  const handleLboParamsChange = useCallback((newParams) => {
    setLboParams(newParams);
  }, []);

  // run function passed to SensitivityPanel (deterministic orchestrator)
  const run = useCallback(async (paramsOrInput) => {
    // Support being called with params only (legacy) or full input for reproducible runs
    const input = typeof paramsOrInput === 'object' && paramsOrInput.params
      ? paramsOrInput
      : { engine: 'lbo', params: paramsOrInput, options: { capture: true } };
    const res = await runLBOEngine(input.params, input.options);
    if (res?.run) {
      setRuns((prev) => [res.run, ...prev]);
    }
    return res?.outputs ?? res;
  }, []);

  // Target for ComparableAnalysis: reuse a simple mapping from current LBO context if available
  const compTarget = useMemo(() => {
    // In a fuller integration, compute target metrics from projections; for now static example
    return { revenue: 700, EBITDA: 250, netDebt: 300 };
  }, []);

  return (
    <div className="h-full flex flex-col">
      <Tabs active={activeTab} onChange={handleTabChange} />

      <div className="flex-1 min-h-0">
        {activeTab === 'LBO' && (
          <div 
            className="h-full flex flex-col space-y-6"
            role="tabpanel"
            id="tabpanel-LBO"
            aria-labelledby="tab-LBO"
          >
            {/* LBO Parameters Section */}
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-border dark:border-gray-700 p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-foreground">LBO Parameters</h3>
                <p className="text-sm text-muted-foreground">
                  Configure leverage buyout model with debt structuring and returns analysis.
                </p>
              </div>
              <LBOPanel baseParams={lboParams} onChange={handleLboParamsChange} />
            </div>

            {/* Results Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Run History */}
              <div className="lg:col-span-1">
                <div className="bg-white dark:bg-gray-900 rounded-lg border border-border dark:border-gray-700 p-4 h-full">
                  <div className="mb-4">
                    <h4 className="text-base font-semibold text-foreground">Run History</h4>
                    <p className="text-sm text-muted-foreground">Previous analysis results</p>
                  </div>
                  <RunHistoryPanel
                    runs={runs}
                    onReRun={({ engine, params, options }) => run({ engine, params, options })}
                    className="h-full"
                  />
                </div>
              </div>

              {/* Quick Results Preview */}
              <div className="lg:col-span-2">
                <div className="bg-white dark:bg-gray-900 rounded-lg border border-border dark:border-gray-700 p-4 h-full">
                  <div className="mb-4">
                    <h4 className="text-base font-semibold text-foreground">Quick Results</h4>
                    <p className="text-sm text-muted-foreground">Key metrics from latest analysis</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-primary/5 dark:bg-blue-950/50 rounded-lg">
                      <div className="text-2xl font-bold text-primary">1.98x</div>
                      <div className="text-sm text-primary dark:text-blue-300">MOIC</div>
                    </div>
                    <div className="text-center p-3 bg-success/5 dark:bg-green-950/50 rounded-lg">
                      <div className="text-2xl font-bold text-success">14.6%</div>
                      <div className="text-sm text-success dark:text-green-300">IRR</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Sensitivity' && (
          <div 
            className="h-full"
            role="tabpanel"
            id="tabpanel-Sensitivity"
            aria-labelledby="tab-Sensitivity"
          >
            <div className="surface-flat h-full">
              <div className="rhythm-card">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground">Sensitivity Analysis</h3>
                  <p className="text-sm text-muted-foreground">
                    Analyze how changes in key assumptions affect valuation outcomes.
                  </p>
                </div>
                <SensitivityPanel baseParams={lboParams} run={run} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Comparable Analysis' && (
          <div 
            className="h-full"
            role="tabpanel"
            id="tabpanel-Comparable Analysis"
            aria-labelledby="tab-Comparable Analysis"
          >
            <div className="surface-flat h-full">
              <div className="rhythm-card">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground">Comparable Analysis</h3>
                  <p className="text-sm text-muted-foreground">
                    Valuation benchmarking using trading and transaction comparables.
                  </p>
                </div>
                <ComparableAnalysis
                  compsItems={MOCK_COMPS}
                  precedents={MOCK_PRECEDENTS}
                  asOfDate="2025-01-01"
                  target={compTarget}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Monte Carlo (DCF)' && (
          <div 
            className="h-full"
            role="tabpanel"
            id="tabpanel-Monte Carlo (DCF)"
            aria-labelledby="tab-Monte Carlo (DCF)"
          >
            <div className="surface-flat h-full">
              <div className="rhythm-card">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground">Monte Carlo DCF</h3>
                  <p className="text-sm text-muted-foreground">
                    Probabilistic valuation using Monte Carlo simulation methods.
                  </p>
                </div>
                <AdvancedDCFBuilder run={run} baseParams={lboParams} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Merger Model' && (
          <div 
            className="h-full"
            role="tabpanel"
            id="tabpanel-Merger Model"
            aria-labelledby="tab-Merger Model"
          >
            <div className="surface-flat h-full">
              <div className="rhythm-card">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground">Merger Model</h3>
                  <p className="text-sm text-muted-foreground">
                    Accretion/dilution analysis and pro forma financial modeling.
                  </p>
                </div>
                <MergerPanel />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default React.memo(ValuationWorkspace);
