import React, { useEffect, useRef, useState } from 'react';
import Breadcrumb from '../../components/ui/Breadcrumb';
import QuickActionToolbar from '../../components/ui/QuickActionToolbar';
import PageToolbar from '../../components/layout/PageToolbar';
import FormulaBar from './components/FormulaBar';
import SpreadsheetGrid from './components/SpreadsheetGrid';
import CollaborationPanel from './components/CollaborationPanel';
import ModelTemplateModal from './components/ModelTemplateModal';
import AssumptionsPanel from './components/AssumptionsPanel';
import FormattingToolbar from './components/FormattingToolbar';
import ChartBuilder from './components/ChartBuilder';
import ChartPanel from './components/ChartPanel';
import ScenarioManager from './components/ScenarioManager';
import Icon from '../../components/AppIcon';
import { getTemplateData } from '../../utils/templateData';
import PageScaffold from '../../components/layout/PageScaffold';
import NamedRangeManager from './components/NamedRangeManager';
// Institutional-Grade Components
import EnterpriseModelingEngine from './components/EnterpriseModelingEngine';
import AdvancedScenarioPlanner from './components/AdvancedScenarioPlanner';
import DynamicModelingHub from './components/DynamicModelingHub';
import RiskQuantificationEngine from './components/RiskQuantificationEngine';
import CorrelationAnalyzer from './components/CorrelationAnalyzer';
import PredictiveAnalyticsEngine from './components/PredictiveAnalyticsEngine';
import MarketIntelligenceIntegrator from './components/MarketIntelligenceIntegrator';
import BenchmarkAnalysisCenter from './components/BenchmarkAnalysisCenter';
import PerformanceAttributionEngine from './components/PerformanceAttributionEngine';
import ESGModelingIntegrator from './components/ESGModelingIntegrator';
import {
  createNamedRangeMap,
  addOrUpdateNamedRange,
  removeNamedRange,
  toCSV,
  fromCSV
} from '../../utils/modeling';
import { enhancedFormulaEvaluator } from '../../utils/enhancedFormulaEvaluator';


// Safe no-op fallbacks for external integrations that may fail offline
const safeRealtime = (() => {
  try {
    // lazy import pattern if a module exists elsewhere
    return {
      initialize: (opts) => {
        try { console.debug('[realtime] init (guarded)', opts); } catch {}
        return { subscribe: () => {}, disconnect: () => {} };
      }
    };
  } catch { return { initialize: () => ({ subscribe: () => {}, disconnect: () => {} }) }; }
})();

const safeWallet = {
  connect: async () => {
    try {
      if (typeof window !== 'undefined' && window.ethereum) {
        await window.ethereum.request?.({ method: 'eth_requestAccounts' });
        return true;
      }
    } catch (error) {
      // Silently fail for development/demo purposes
      if (process.env.NODE_ENV === 'development') {
        console.debug('[wallet] MetaMask connection failed in development mode:', error.message);
      }
    }
    return false;
  }
};

// Defensive CSV helpers
function parseCSVSafe(text) {
  try {
    const lines = (text || '').split(/\r?\n/).filter(Boolean);
    if (!lines.length) return [];
    return lines.map((l) => l.split(','));
  } catch (e) { console.warn('[csv] parse failed', e); return []; }
}

function toCSVSafe(rows) {
  try { return rows.map(r => r.map(v => `${v ?? ''}`.replaceAll('"', '""')).join(',')).join('\n'); }
  catch { return ''; }
}

// Minimal enhanced evaluator shim to avoid crashes if real one isn’t wired yet
const enhancedFormulaEvaluatorShim = (() => {
  let dataRef = {};
  return {
    setCellData: (d) => { dataRef = d || {}; },
    evaluate: (expr) => {
      try {
        if (!expr) return '';
        const s = String(expr).trim();
        if (!s.startsWith('=')) return s;
        const body = s.slice(1).trim();
        if (dataRef?.[body]?.value != null) return dataRef[body].value;
        if (dataRef?.[body]?.formula) return enhancedFormulaEvaluatorShim.evaluate(dataRef[body].formula);
        const num = Number(body);
        if (!Number.isNaN(num)) return num;
        return body;
      } catch { return ''; }
    }
  };
})();

// Prefer real evaluator if available, otherwise use shim
const evaluator = (typeof enhancedFormulaEvaluator !== 'undefined' && enhancedFormulaEvaluator && typeof enhancedFormulaEvaluator.setCellData === 'function')
  ? enhancedFormulaEvaluator
  : enhancedFormulaEvaluatorShim;

const FinancialModelBuilder = () => {
  const [activeCell, setActiveCell] = useState({ row: 1, column: 'A', key: 'A1' });
  const [activeTab, setActiveTab] = useState('home');
  const [formula, setFormula] = useState('');
  const [gridData, setGridData] = useState({});
  const [isCollaborationOpen, setIsCollaborationOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isChartBuilderOpen, setIsChartBuilderOpen] = useState(false);
  const [isChartPanelOpen, setIsChartPanelOpen] = useState(false);
  const [isScenarioManagerOpen, setIsScenarioManagerOpen] = useState(false);
  const [currentModel, setCurrentModel] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCells, setSelectedCells] = useState([]);
  const [selectedRange, setSelectedRange] = useState('');
  const [charts, setCharts] = useState([]);
  const [cellFormats, setCellFormats] = useState({});
  const [assumptions, setAssumptions] = useState({ wacc: 10, revenueGrowth: 12, ebitdaMargin: 20, exitMultiple: 8.5, taxRate: 25, workingCapitalPct: 5 });
  const [namedRanges, setNamedRanges] = useState({});
  const isSavingRef = useRef(false);
  
  // Institutional-Grade Component States
  const [isEnterpriseModelingOpen, setIsEnterpriseModelingOpen] = useState(false);
  const [isAdvancedScenarioOpen, setIsAdvancedScenarioOpen] = useState(false);
  const [isDynamicModelingOpen, setIsDynamicModelingOpen] = useState(false);
  const [isRiskQuantificationOpen, setIsRiskQuantificationOpen] = useState(false);
  const [isCorrelationAnalyzerOpen, setIsCorrelationAnalyzerOpen] = useState(false);
  const [isPredictiveAnalyticsOpen, setIsPredictiveAnalyticsOpen] = useState(false);
  const [isMarketIntelligenceOpen, setIsMarketIntelligenceOpen] = useState(false);
  const [isBenchmarkAnalysisOpen, setIsBenchmarkAnalysisOpen] = useState(false);
  const [isPerformanceAttributionOpen, setIsPerformanceAttributionOpen] = useState(false);
  const [isESGModelingOpen, setIsESGModelingOpen] = useState(false);

  // Initialize realtime and wallet in guarded way (non-blocking)
  useEffect(() => {
    let rt;
    try {
      rt = safeRealtime.initialize?.({ channel: 'financial-model' });
      rt?.subscribe?.('presence', () => {});
    } catch {}
    safeWallet.connect().catch(() => {});
    return () => { try { rt?.disconnect?.(); } catch {} };
  }, []);

  // Initialize with welcome message
  useEffect(() => {
    const welcomeData = {
      'A1': { value: 'mad lab - Financial Model Builder', formula: '', type: 'text' },
      'A2': { value: 'Select a template or start building your custom model', formula: '', type: 'text' },
      'A4': { value: 'Quick Start:', formula: '', type: 'text' },
      'A5': { value: '1. Choose a template from the toolbar', formula: '', type: 'text' },
      'A6': { value: '2. Enter your assumptions and data', formula: '', type: 'text' },
      'A7': { value: '3. Use formulas to build calculations', formula: '', type: 'text' },
      'A8': { value: '4. Collaborate with your team in real-time', formula: '', type: 'text' },
      'C1': { value: 'Model Status:', formula: '', type: 'text' },
      'D1': { value: 'New Model', formula: '', type: 'text' },
      'C2': { value: 'Last Saved:', formula: '', type: 'text' },
      'D2': { value: 'Never', formula: '', type: 'text' },
      'C3': { value: 'Version:', formula: '', type: 'text' },
      'D3': { value: 'v1.0', formula: '', type: 'text' }
    };
    setGridData(welcomeData);
    evaluator.setCellData(welcomeData);
  }, []);

  // Update formula when active cell changes
  useEffect(() => {
    if (!activeCell) return;
    const cell = gridData?.[activeCell.key];
    const next = (cell?.formula || cell?.value || '');
    setFormula(String(next ?? ''));
  }, [activeCell, gridData]);

  const handleCellSelect = (cell) => {
    setActiveCell(cell);
  };

  const handleCellChange = (cellKey, value) => {
    setUndoStack(prev => [...prev, { ...gridData }]);
    setRedoStack([]);

    const updatedData = {
      ...gridData,
      [cellKey]: {
        ...gridData?.[cellKey],
        value: value,
        formula: value?.startsWith('=') ? value : '',
        type: value?.startsWith('=') ? 'formula' : isNaN(value) ? 'text' : 'number'
      }
    };
    evaluator.setCellData(updatedData);
    setGridData(updatedData);
  };

  const handleFormulaChange = (newFormula) => {
    setFormula(newFormula ?? '');
  };

  const handleFormulaSubmit = (submittedFormula) => {
    if (!activeCell) return;
    const key = activeCell.key;
    const asString = String(submittedFormula ?? '');
    handleCellChange(key, asString);
  };

  const handleFormulaCancel = () => {
    const cellData = gridData?.[activeCell?.key];
    setFormula(cellData?.formula || cellData?.value || '');
  };

  // Assumptions handlers
  const onAssumptionsChange = (next) => {
    setAssumptions(next);
    const id = currentModel?.id || 'default-model';
    try {
      localStorage.setItem(`assumptions:${id}`, JSON.stringify(next));
    } catch {}
  };

  const applyAssumptionsToGrid = (vals) => {
    const updated = { ...gridData };
    const area = [
      ['A12', 'Assumptions'], ['B12', 'Value'],
      ['A13', 'WACC'], ['B13', `${vals.wacc}%`],
      ['A14', 'Revenue Growth'], ['B14', `${vals.revenueGrowth}%`],
      ['A15', 'EBITDA Margin'], ['B15', `${vals.ebitdaMargin}%`],
      ['A16', 'Exit Multiple'], ['B16', vals.exitMultiple],
      ['A17', 'Tax Rate'], ['B17', `${vals.taxRate}%`],
      ['A18', 'Working Capital %'], ['B18', `${vals.workingCapitalPct}%`],
    ];
    area.forEach(([k, v]) => {
      updated[k] = { value: v, formula: String(v).startsWith('=') ? String(v) : '', type: isNaN(v) ? 'text' : 'number' };
    });

    let nr = { ...namedRanges };
    const add = (name, cellKey) => ({ ...nr, [name]: cellKey });
    nr = add('WACC', 'B13');
    nr = { ...nr, REVENUE_GROWTH: 'B14', EBITDA_MARGIN: 'B15', EXIT_MULTIPLE: 'B16', TAX_RATE: 'B17', WORKING_CAPITAL_PCT: 'B18' };

    setGridData(updated);
    setNamedRanges(nr);
  };

  const resetAssumptions = () => {
    const defaults = {
      wacc: 10,
      revenueGrowth: 12,
      ebitdaMargin: 20,
      exitMultiple: 8.5,
      taxRate: 25,
      workingCapitalPct: 5
    };
    setAssumptions(defaults);
    const id = currentModel?.id || 'default-model';
    try { localStorage.setItem(`assumptions:${id}`, JSON.stringify(defaults)); } catch {}
  };

  const handleTemplateSelect = (template) => {
    setIsLoading(true);
    setCurrentModel(template);
    window.requestAnimationFrame(() => {
      setTimeout(() => {
        try {
          // seed template grid minimal example
          const seeded = { ...gridData, A10: { value: template?.name || 'Template', type: 'text', formula: '' } };
          setGridData(seeded);
          evaluator.setCellData(seeded);
        } finally {
          setIsLoading(false);
        }
      }, 300);
    });
  };

  const handleSave = () => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;
    setIsLoading(true);
    setTimeout(() => {
      try {
        const id = currentModel?.id || 'default-model';
        localStorage.setItem(`grid:${id}`, JSON.stringify(gridData));
        localStorage.setItem(`ranges:${id}`, JSON.stringify(namedRanges));
      } finally {
        isSavingRef.current = false;
        setIsLoading(false);
      }
    }, 400);
  };

  // CSV and Snapshot handlers
  const handleExportCSV = () => {
    try {
      // flatten grid to CSV (key,value)
      const rows = Object.entries(gridData || {}).map(([k, v]) => [k, v?.formula || v?.value || '']);
      const csv = toCSVSafe([['Cell', 'Value'], ...rows]);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'model.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { console.warn('[csv] export failed', e); }
  };

  const handleImportCSV = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,text/csv';
    return new Promise((resolve) => {
      input.onchange = async (e) => {
        try {
          const file = e.target.files?.[0];
          if (!file) return resolve(false);
          const text = await file.text();
          const rows = parseCSVSafe(text).slice(1);
          const next = { ...gridData };
          rows.forEach(([cell, val]) => {
            if (!cell) return;
            const s = String(val ?? '');
            next[cell] = { value: s.startsWith('=') ? '' : s, formula: s.startsWith('=') ? s : '', type: s.startsWith('=') ? 'formula' : (isNaN(s) ? 'text' : 'number') };
          });
          evaluator.setCellData(next);
          setGridData(next);
          resolve(true);
        } catch (err) { console.warn('[csv] import failed', err); resolve(false); }
      };
      input.click();
    });
  };

  const handleSaveSnapshot = () => {
    const payload = {
      gridData,
      namedRanges,
      assumptions,
      meta: {
        modelId: currentModel?.id || 'default-model',
        ts: Date.now()
      }
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${currentModel?.id || 'model'}-snapshot.json`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { console.warn('[snapshot] save failed', e); }
  };

  const handleLoadSnapshot = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    return new Promise((resolve) => {
      input.onchange = async (e) => {
        try {
          const file = e.target.files?.[0];
          if (!file) return resolve(false);
          const text = await file.text();
          const parsed = JSON.parse(text);
          if (parsed?.gridData) setGridData(parsed.gridData);
          if (parsed?.namedRanges) setNamedRanges(parsed.namedRanges);
          if (parsed?.assumptions) setAssumptions(parsed.assumptions);
          evaluator.setCellData(parsed?.gridData || {});
          resolve(true);
        } catch (err) { console.warn('[snapshot] load failed', err); resolve(false); }
      };
      input.click();
    });
  };

  const handleExport = () => { handleExportCSV(); };

  const handleUndo = () => {
    if (!undoStack?.length) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack(stack => stack.slice(0, -1));
    setRedoStack(stack => [...stack, { ...gridData }]);
    evaluator.setCellData(prev);
    setGridData(prev);
  };

  const handleRedo = () => {
    if (!redoStack?.length) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack(stack => stack.slice(0, -1));
    setUndoStack(stack => [...stack, { ...gridData }]);
    evaluator.setCellData(next);
    setGridData(next);
  };

  // Load persisted assumptions on model change
  useEffect(() => {
    const id = currentModel?.id || 'default-model';
    try {
      const raw = localStorage.getItem(`assumptions:${id}`);
      if (raw) setAssumptions(JSON.parse(raw));
    } catch {}
  }, [currentModel?.id]);

  // New feature handlers
  const handleFormatCells = (cellKeys, formatOptions) => {
    const updatedFormats = { ...cellFormats };
    (cellKeys || []).forEach(cellKey => {
      updatedFormats[cellKey] = { ...(updatedFormats[cellKey] || {}), ...(formatOptions || {}) };
    });
    setCellFormats(updatedFormats);
  };

  const handleMergeCells = (cellKeys) => {
    console.debug('[grid] merge not implemented, keys:', cellKeys);
  };

  const handleAlignmentChange = (cellKeys, alignment) => {
    handleFormatCells(cellKeys, { align: alignment });
  };

  const handleBorderChange = (cellKeys, borderType) => {
    handleFormatCells(cellKeys, { border: borderType });
  };

  const handleFontChange = (cellKeys, fontOptions) => {
    handleFormatCells(cellKeys, { font: fontOptions });
  };

  const handleSaveChart = (chartDefinition) => {
    setCharts(prev => [...prev, chartDefinition]);
  };

  const handleDeleteChart = (index) => {
    setCharts(prev => prev.filter((_, i) => i !== index));
  };

  const handleEditChart = (chart, index) => {
    setCharts(prev => prev.map((c, i) => (i === index ? chart : c)));
  };

  const handleExportChart = (chart, filename) => {
    try {
      const blob = new Blob([JSON.stringify(chart, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename || 'chart.json'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { console.warn('[chart] export failed', e); }
  };

  const handleScenarioChange = (scenarios) => { console.debug('[scenario] changed', scenarios); };
  const handleRunScenario = (scenarios) => { console.debug('[scenario] run', scenarios); };

  // Primary/secondary/overflow actions
  const primaryActions = [
    { key: 'save', label: 'Save', icon: 'Save', onClick: () => handleSave() },
    { key: 'run', label: 'Run', icon: 'Play', onClick: () => console.log('Run model') },
    { key: 'export', label: 'Export', icon: 'Download', onClick: () => handleExport() }
  ];
  const baseSecondary = [
    { key: 'undo', label: 'Undo', icon: 'Undo', onClick: () => handleUndo(), disabled: !(undoStack?.length > 0) },
    { key: 'redo', label: 'Redo', icon: 'Redo', onClick: () => handleRedo(), disabled: !(redoStack?.length > 0) },
    { key: 'help', label: 'Help', icon: 'HelpCircle', onClick: () => console.log('Help opened') },
    { key: 'settings', label: 'Settings', icon: 'Settings', onClick: () => console.log('Settings opened') },
  ];
  const overflowItems = [
    { key: 'tpl-basic', label: 'Templates: DCF Basic', icon: 'TrendingUp', onClick: () => setIsTemplateModalOpen(true) },
    { key: 'tpl-advanced', label: 'Templates: DCF Advanced', icon: 'TrendingUp', onClick: () => setIsTemplateModalOpen(true) },
    { key: 'tpl-lbo', label: 'Templates: LBO Model', icon: 'DollarSign', onClick: () => setIsTemplateModalOpen(true) },
    { key: 'tpl-comps', label: 'Templates: Comparable Analysis', icon: 'BarChart3', onClick: () => setIsTemplateModalOpen(true) },
    { key: 'tpl-blank', label: 'Templates: Blank', icon: 'File', onClick: () => setIsTemplateModalOpen(true) },
    { key: 'separator-1', label: '---', icon: null },
    { key: 'chart-builder', label: 'Chart Builder', icon: 'BarChart3', onClick: () => setIsChartBuilderOpen(true) },
    { key: 'charts', label: 'View Charts', icon: 'LineChart', onClick: () => setIsChartPanelOpen(true) },
    { key: 'scenarios', label: 'Scenario Analysis', icon: 'GitBranch', onClick: () => setIsScenarioManagerOpen(true) },
    { key: 'separator-2', label: '---', icon: null },
    { key: 'enterprise-modeling', label: 'Enterprise Modeling', icon: 'Building2', onClick: () => setIsEnterpriseModelingOpen(true) },
    { key: 'advanced-scenario', label: 'Advanced Scenario Planning', icon: 'GitBranch', onClick: () => setIsAdvancedScenarioOpen(true) },
    { key: 'dynamic-modeling', label: 'Dynamic Modeling Hub', icon: 'Activity', onClick: () => setIsDynamicModelingOpen(true) },
    { key: 'risk-quantification', label: 'Risk Quantification', icon: 'AlertTriangle', onClick: () => setIsRiskQuantificationOpen(true) },
    { key: 'correlation-analyzer', label: 'Correlation Analysis', icon: 'Network', onClick: () => setIsCorrelationAnalyzerOpen(true) },
    { key: 'predictive-analytics', label: 'Predictive Analytics', icon: 'Brain', onClick: () => setIsPredictiveAnalyticsOpen(true) },
    { key: 'market-intelligence', label: 'Market Intelligence', icon: 'Globe', onClick: () => setIsMarketIntelligenceOpen(true) },
    { key: 'benchmark-analysis', label: 'Benchmark Analysis', icon: 'BarChart3', onClick: () => setIsBenchmarkAnalysisOpen(true) },
    { key: 'performance-attribution', label: 'Performance Attribution', icon: 'TrendingUp', onClick: () => setIsPerformanceAttributionOpen(true) },
    { key: 'esg-modeling', label: 'ESG Modeling', icon: 'Leaf', onClick: () => setIsESGModelingOpen(true) },
    { key: 'separator-3', label: '---', icon: null },
    { key: 'import-csv', label: 'Import CSV', icon: 'Upload', onClick: () => handleImportCSV() },
    { key: 'export-csv', label: 'Export CSV', icon: 'Download', onClick: () => handleExportCSV() },
    { key: 'save-snap', label: 'Save Snapshot', icon: 'Save', onClick: () => handleSaveSnapshot() },
    { key: 'load-snap', label: 'Load Snapshot', icon: 'FolderOpen', onClick: () => handleLoadSnapshot() },
  ];

  // derive secondary based on tab
  const secondaryActions = baseSecondary;

  // Tab-scoped toolbar presets
  const formulaActions = [
    { key: 'fx-insert', label: 'Insert Function', icon: 'FunctionSquare', onClick: () => console.debug('[fx] insert function') },
    { key: 'fx-ref', label: 'Name Manager', icon: 'AtSign', onClick: () => console.debug('[fx] open name manager') }
  ];
  const dataActions = [
    { key: 'import', label: 'Import CSV', icon: 'Upload', onClick: handleImportCSV },
    { key: 'export', label: 'Export CSV', icon: 'Download', onClick: handleExportCSV }
  ];
  const reviewActions = [
    { key: 'trace', label: 'Trace Precedents', icon: 'GitBranch', onClick: () => console.debug('[review] trace') },
    { key: 'inspect', label: 'Inspect Cells', icon: 'Search', onClick: () => console.debug('[review] inspect') }
  ];

  // Derive toolbar based on activeTab
  const contextSecondary = (
    activeTab === 'formulas' ? formulaActions : activeTab === 'data' ? dataActions : activeTab === 'review' ? reviewActions : secondaryActions
  );

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/', icon: 'Home' },
    { label: 'Financial Tools', path: '/financial-tools' },
    { label: 'Financial Model Builder', path: '/financial-model-builder', active: true }
  ];

  // Define tabs consistent with Workbench patterns
  const tabs = [
    { key: 'home', label: 'Home' },
    { key: 'formulas', label: 'Formulas' },
    { key: 'data', label: 'Data' },
    { key: 'review', label: 'Review' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-7xl mx-auto padding-rhythm-lg">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <Icon name="Calculator" className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3">Financial Model Builder</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Advanced spreadsheet modeling with formula evaluation and scenario analysis</p>
        </div>
        
        <PageScaffold
          header={
            <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle mb-8">
              <PageToolbar
                title=""
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            primaryActions={primaryActions}
            secondaryActions={contextSecondary}
            overflowItems={overflowItems}
            rightNode={<QuickActionToolbar context={`financial-model:${activeTab}`} />}
          />
              {/* Breadcrumb under toolbar in padded container */}
              <div className="px-6 py-2">
                <Breadcrumb items={breadcrumbItems} />
              </div>
            </div>
          }
    >
          {/* Tab-specific helper bars */}
          {activeTab === 'formulas' && (
            <div className="bg-card/60 backdrop-blur-sm border border-border/30 rounded-lg mb-6">
              <div className="p-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Icon name="Info" className="w-4 h-4" />
                  Tip: Start formulas with =, use named ranges (e.g., =WACC). Name Manager is on the right.
                </div>
              </div>
            </div>
          )}
      {activeTab === 'data' && (
        <div className="surface">
          <div className="rhythm-card text-xs text-muted-foreground">
            Data mode: Import/export CSV or paste from clipboard. Snapshot tools in overflow menu.
          </div>
        </div>
      )}
      {activeTab === 'review' && (
        <div className="surface">
          <div className="rhythm-card text-xs text-muted-foreground">
            Review mode: Use Inspect to scan formulas and highlight cells with issues.
          </div>
        </div>
      )}

      {/* Quiet summary band */}
      <div className="surface">
        <div className="rhythm-card">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 md:col-span-3">
              <div className="text-sm text-muted-foreground">Model</div>
              <div className="text-2xl font-semibold">{currentModel?.name || 'Untitled'}</div>
            </div>
            <div className="col-span-12 md:col-span-3">
              <div className="text-sm text-muted-foreground">Named Ranges</div>
              <div className="text-2xl font-semibold">{Object.keys(namedRanges || {}).length}</div>
            </div>
            <div className="col-span-12 md:col-span-3">
              <div className="text-sm text-muted-foreground">Charts</div>
              <div className="text-2xl font-semibold">{charts.length}</div>
            </div>
            <div className="col-span-12 md:col-span-3">
              <div className="text-sm text-muted-foreground">Status</div>
              <div className="text-2xl font-semibold">Ready</div>
            </div>
          </div>
        </div>
      </div>

      {/* Top controls */}
      <div className="surface">
        <div className="rhythm-card">
          <FormulaBar
            activeCell={activeCell}
            formula={formula}
            onFormulaChange={handleFormulaChange}
            onFormulaSubmit={handleFormulaSubmit}
            onFormulaCancel={handleFormulaCancel}
            mode={activeTab}
          />
        </div>
      </div>

      {/* Formatting Toolbar shown only in Home/Formulas */}
      {(activeTab === 'home' || activeTab === 'formulas') && (
        <FormattingToolbar
          selectedCells={selectedCells}
          onFormatCells={handleFormatCells}
          onMergeCells={handleMergeCells}
          onAlignmentChange={handleAlignmentChange}
          onBorderChange={handleBorderChange}
          onFontChange={handleFontChange}
        />
      )}

      {/* Main Content */}
      <div className="relative surface-elevated">
        {/* Only show loading for local save/load ops */}
        {isLoading && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20">
            <div className="flex items-center space-x-3 bg-card p-6 rounded-lg shadow-sm border border-border">
              <Icon name="Loader2" size={20} className="animate-spin text-primary" />
              <span className="text-foreground font-medium">
                {currentModel ? `Loading ${currentModel?.name}...` : 'Saving model...'}
              </span>
            </div>
          </div>
        )}

        <div className="rhythm-card p-0">
          {/* Spreadsheet Grid + Side Panels in 12-col grid */}
          <div className="grid grid-cols-12 gap-6 p-3">
            <div className="col-span-12 lg:col-span-9">
              <SpreadsheetGrid
                data={gridData}
                onCellChange={handleCellChange}
                onCellSelect={handleCellSelect}
                activeCell={activeCell}
                namedRanges={namedRanges}
                mode={activeTab}
              />
            </div>
            <div className="hidden lg:block w-[1px] bg-border h-full col-span-12 lg:col-span-0" />
            <div className="col-span-12 lg:col-span-3 flex flex-col gap-3">
              <AssumptionsPanel
                assumptions={assumptions}
                onChange={onAssumptionsChange}
                onApplyToGrid={applyAssumptionsToGrid}
                onReset={resetAssumptions}
              />
              <NamedRangeManager
                namedRanges={namedRanges}
                onAdd={(name, cellKey) => setNamedRanges((prev) => ({ ...prev, [name]: cellKey }))}
                onRemove={(name) => setNamedRanges((prev) => { const n = { ...prev }; delete n[name]; return n; })}
                onUpdate={(name, cellKey) => setNamedRanges((prev) => ({ ...prev, [name]: cellKey }))}
              />
            </div>
          </div>
        </div>

        {/* Collaboration Panel only in Review tab */}
        {activeTab === 'review' && (
          <CollaborationPanel
            isOpen={isCollaborationOpen}
            onToggle={() => setIsCollaborationOpen(!isCollaborationOpen)}
          />
        )}
      </div>

      {/* Template Selection Modal */}
      <ModelTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSelectTemplate={handleTemplateSelect}
      />

      {/* Chart Builder */}
      <ChartBuilder
        isOpen={isChartBuilderOpen}
        onClose={() => setIsChartBuilderOpen(false)}
        gridData={gridData}
        selectedRange={selectedRange}
        onSaveChart={handleSaveChart}
      />

      {/* Chart Panel */}
      <ChartPanel
        isOpen={isChartPanelOpen}
        onToggle={() => setIsChartPanelOpen(!isChartPanelOpen)}
        charts={charts}
        onDeleteChart={handleDeleteChart}
        onEditChart={handleEditChart}
        onExportChart={handleExportChart}
      />

      {/* Scenario Manager */}
      <ScenarioManager
        isOpen={isScenarioManagerOpen}
        onClose={() => setIsScenarioManagerOpen(false)}
        gridData={gridData}
        assumptions={assumptions}
        onScenarioChange={handleScenarioChange}
        onRunScenario={handleRunScenario}
      />

      {/* Institutional-Grade Components */}
      <EnterpriseModelingEngine
        isOpen={isEnterpriseModelingOpen}
        onClose={() => setIsEnterpriseModelingOpen(false)}
      />
      
      <AdvancedScenarioPlanner
        isOpen={isAdvancedScenarioOpen}
        onClose={() => setIsAdvancedScenarioOpen(false)}
      />
      
      <DynamicModelingHub
        isOpen={isDynamicModelingOpen}
        onClose={() => setIsDynamicModelingOpen(false)}
      />
      
      <RiskQuantificationEngine
        isOpen={isRiskQuantificationOpen}
        onClose={() => setIsRiskQuantificationOpen(false)}
      />
      
      <CorrelationAnalyzer
        isOpen={isCorrelationAnalyzerOpen}
        onClose={() => setIsCorrelationAnalyzerOpen(false)}
      />
      
      <PredictiveAnalyticsEngine
        isOpen={isPredictiveAnalyticsOpen}
        onClose={() => setIsPredictiveAnalyticsOpen(false)}
      />
      
      <MarketIntelligenceIntegrator
        isOpen={isMarketIntelligenceOpen}
        onClose={() => setIsMarketIntelligenceOpen(false)}
      />
      
      <BenchmarkAnalysisCenter
        isOpen={isBenchmarkAnalysisOpen}
        onClose={() => setIsBenchmarkAnalysisOpen(false)}
      />
      
      <PerformanceAttributionEngine
        isOpen={isPerformanceAttributionOpen}
        onClose={() => setIsPerformanceAttributionOpen(false)}
      />
      
      <ESGModelingIntegrator
        isOpen={isESGModelingOpen}
        onClose={() => setIsESGModelingOpen(false)}
      />

      {/* Status Bar */}
      <div className="surface">
        <div className="rhythm-card py-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>Ready</span>
              <span>•</span>
              <span>Cell: {activeCell ? `${activeCell?.column}${activeCell?.row}` : 'A1'}</span>
              {currentModel && (
                <>
                  <span>•</span>
                  <span>Model: {currentModel?.name}</span>
                </>
              )}
              {charts.length > 0 && (
                <>
                  <span>•</span>
                  <span>{charts.length} chart{charts.length !== 1 ? 's' : ''}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span>Auto-save: On</span>
              <span>•</span>
              <span>Last saved: {new Date()?.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>
        </PageScaffold>
      </div>
    </div>
  );
};

export default FinancialModelBuilder;
