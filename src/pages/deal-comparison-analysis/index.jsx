import React, { useMemo, useState, Suspense, useEffect, useCallback } from "react";
import { useUserPrefs } from "../../contexts/UserPrefsContext";
import Button from "../../components/ui/Button.jsx";
import * as dealService from "../../utils/dealService";
import DealComparisonGrid from "./components/DealComparisonGrid";
import DealComparisonHeader from "./components/DealComparisonHeader";
import ScenarioToolbar from "./components/ScenarioToolbar";
import ColumnConfigPanel from "./components/ColumnConfigPanel";
import { computeKPIs } from "../../utils/dealComparison/kpiEngine";

// Lazy-load the insights to reduce initial bundle size
const IntelligentDealInsights = React.lazy(() => import("./components/IntelligentDealInsights"));

/**
 * Best-in-class upgrade scaffold for the Deal Comparison Analysis page.
 * - Adds header controls (view modes, save/export)
 * - Adds ScenarioToolbar for KPI assumptions
 * - Adds ColumnConfigPanel for configurable comparison columns
 * - Wires basic recompute triggers and persistence scaffolding
 */
export default function DealComparisonAnalysisPage() {
  const { state } = useUserPrefs();
  const [selectedDealId, setSelectedDealId] = useState(null);
  const [saveStatus, setSaveStatus] = useState('idle');

  // Attempt to pull deals from service; if unavailable or empty, provide sample data
  const [serviceDeals, setServiceDeals] = useState([]);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        if (typeof dealService?.getDeals === "function") {
          const result = await dealService.getDeals();
          if (result?.success && Array.isArray(result.data)) {
            setServiceDeals(result.data);
          } else {
            setServiceDeals([]);
          }
        } else {
          setServiceDeals([]);
        }
      } catch (error) {
        console.warn("Failed to fetch deals:", error);
        setServiceDeals([]);
      }
    };

    fetchDeals();
  }, []);

  const fallbackDeals = useMemo(() => ([
    { id: "DEAL-001", name: "Alpha Aesthetics", stage: "diligence", enterpriseValue: 25000000, ttmEbitda: 3200000, evEbitdaMultiple: 7.8, projectedIrr: 0.27, revenueGrowth: 0.18, riskScore: 4, ttmRevenue: 14500000, ebitdaMargin: 0.22, patientVolume: 42000, avgRevenuePerPatient: 345, locationCount: 6, recommendation: "buy", investmentThesis: "Strong growth with improving margins and scalable operating model.", keyStrengths: ["Experienced operators", "Solid payer mix", "Scalable playbook"], keyRisks: ["Regional saturation risk", "EMR migration"] , serviceMix: { injectables: 0.36, devices: 0.28, wellness: 0.22, retail: 0.14 } },
    { id: "DEAL-002", name: "Beacon Wellness", stage: "negotiation", enterpriseValue: 40000000, ttmEbitda: 4500000, evEbitdaMultiple: 8.9, projectedIrr: 0.23, revenueGrowth: 0.12, riskScore: 5, ttmRevenue: 21000000, ebitdaMargin: 0.21, patientVolume: 51000, avgRevenuePerPatient: 410, locationCount: 8, recommendation: "hold", investmentThesis: "Stable growth with strong device mix; needs integration to unlock margins.", keyStrengths: ["Strong device revenue", "Attractive markets"], keyRisks: ["Integration risk", "Device capex cycles"] , serviceMix: { injectables: 0.30, devices: 0.35, wellness: 0.20, retail: 0.15 } },
    { id: "DEAL-003", name: "Cascade Medispa", stage: "prospect", enterpriseValue: 15000000, ttmEbitda: 1600000, evEbitdaMultiple: 9.4, projectedIrr: 0.21, revenueGrowth: 0.25, riskScore: 6, ttmRevenue: 9000000, ebitdaMargin: 0.18, patientVolume: 28000, avgRevenuePerPatient: 290, locationCount: 3, recommendation: "buy", investmentThesis: "High growth profile; margin uplift with centralized procurement.", keyStrengths: ["High growth", "Underserved geography"], keyRisks: ["Leadership bandwidth", "Vendor concentration"] , serviceMix: { injectables: 0.40, devices: 0.22, wellness: 0.25, retail: 0.13 } },
    { id: "DEAL-004", name: "Delta Aesthetics", stage: "diligence", enterpriseValue: 30000000, ttmEbitda: 3800000, evEbitdaMultiple: 7.4, projectedIrr: 0.29, revenueGrowth: 0.10, riskScore: 3, ttmRevenue: 17000000, ebitdaMargin: 0.25, patientVolume: 36000, avgRevenuePerPatient: 472, locationCount: 5, recommendation: "strong_buy", investmentThesis: "Compelling IRR with risk-mitigated integration path.", keyStrengths: ["Experienced mgmt", "Strong margins"], keyRisks: ["Recruiting key clinicians"] , serviceMix: { injectables: 0.34, devices: 0.26, wellness: 0.24, retail: 0.16 } }
  ]), []);

  const deals = useMemo(() => {
    if (serviceDeals?.length > 0) return serviceDeals;
    return fallbackDeals;
  }, [serviceDeals, fallbackDeals]);

  // Scenario state for KPI recompute toggles - moved before usage
  const [scenario, setScenario] = useState({
    currency: "USD",
    timeframe: "TTM",
    riskTier: "medium",
    discountRate: 20,
    normalization: false
  });

  // Recomputed KPIs based on scenario; feed into grid
  const computedDeals = useMemo(() => computeKPIs(deals.slice(0, 4), scenario), [deals, scenario]);

  const currentDeal = useMemo(() => {
    const defaultId = selectedDealId || deals[0]?.id || null;
    return deals.find((d) => d.id === defaultId) || deals[0] || {};
  }, [deals, selectedDealId]);

  const candidates = useMemo(() => deals.filter((d) => d.id !== currentDeal?.id), [deals, currentDeal]);

  const [stageBenchmarks, setStageBenchmarks] = useState({ prospect: 14, diligence: 12, negotiation: 7, signed: 3 });

  useEffect(() => {
    const fetchBenchmarks = async () => {
      try {
        if (typeof dealService?.getStageBenchmarks === "function") {
          const result = await dealService.getStageBenchmarks();
          if (result?.success && result.data) {
            setStageBenchmarks(result.data);
          }
        }
      } catch (error) {
        console.warn("Failed to fetch stage benchmarks:", error);
      }
    };

    fetchBenchmarks();
  }, []);

  const handleScenarioChange = useCallback((partial) => {
    setScenario((s) => ({ ...s, ...partial }));
    // In a subsequent iteration, trigger KPI recompute via a kpiEngine
  }, []);

  const resetScenario = useCallback(() => {
    setScenario({ currency: "USD", timeframe: "TTM", riskTier: "medium", discountRate: 20, normalization: false });
  }, []);

  // Column configuration state
  const availableColumns = useMemo(
    () => [
      { key: "enterpriseValue", label: "Enterprise Value", group: "Valuation", defaultVisible: true },
      { key: "ttmEbitda", label: "TTM EBITDA", group: "Financials", defaultVisible: true },
      { key: "evEbitdaMultiple", label: "EV / EBITDA", group: "Valuation", defaultVisible: true },
      { key: "projectedIrr", label: "Projected IRR", group: "Returns", defaultVisible: true },
      { key: "revenueGrowth", label: "Revenue Growth", group: "Growth", defaultVisible: true },
      { key: "ebitdaMargin", label: "EBITDA Margin", group: "Financials", defaultVisible: false },
      { key: "patientVolume", label: "Patient Volume", group: "Ops", defaultVisible: false },
      { key: "avgRevenuePerPatient", label: "Avg Rev / Patient", group: "Ops", defaultVisible: false },
      { key: "locationCount", label: "Locations", group: "Ops", defaultVisible: false },
      { key: "riskScore", label: "Risk Score", group: "Risk", defaultVisible: false }
    ],
    []
  );

  const [visibleColumns, setVisibleColumns] = useState(
    availableColumns.filter((c) => c.defaultVisible).map((c) => c.key)
  );
  const [pinned, setPinned] = useState({ left: ["enterpriseValue"], right: [] });
  const [presets, setPresets] = useState(["Valuation", "Risk", "Performance"]);

  const handlePin = useCallback((side, key) => {
    setPinned((p) => {
      if (side === "none") {
        return { left: p.left.filter((k) => k !== key), right: p.right.filter((k) => k !== key) };
      }
      if (side === "left") {
        return { left: Array.from(new Set([...p.left, key])), right: p.right.filter((k) => k !== key) };
      }
      if (side === "right") {
        return { right: Array.from(new Set([...p.right, key])), left: p.left.filter((k) => k !== key) };
      }
      return p;
    });
  }, []);

  const handleReorder = useCallback((source, dest) => {
    setVisibleColumns((cols) => {
      const next = [...cols];
      const [moved] = next.splice(source, 1);
      next.splice(dest, 0, moved);
      return next;
    });
  }, []);

  const handleSavePreset = useCallback((name) => {
    // Persist to user prefs in a later iteration; for now store in local state
    setPresets((p) => Array.from(new Set([...p, name])));
  }, []);

  const handleApplyPreset = useCallback((name) => {
    // Simple demo presets
    if (name === "Valuation") {
      setVisibleColumns(["enterpriseValue", "ttmEbitda", "evEbitdaMultiple", "projectedIrr"]);
    } else if (name === "Risk") {
      setVisibleColumns(["riskScore", "evEbitdaMultiple", "projectedIrr"]);
    } else if (name === "Performance") {
      setVisibleColumns(["ttmEbitda", "ebitdaMargin", "revenueGrowth", "avgRevenuePerPatient"]);
    }
  }, []);

  // Header actions (stubbed for now)
  const [viewMode, setViewMode] = useState("executive");
  
  const handleSave = useCallback(() => {
    setSaveStatus('saving');
    console.info("Save comparison set", { visibleColumns, pinned, scenario, viewMode });
    // Simulate save operation
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 1000);
  }, [visibleColumns, pinned, scenario, viewMode]);

  const handleExport = useCallback(() => {
    console.info("Export comparison start");
    // In a later pass, integrate exportUtils to CSV/XLSX
  }, []);

  return (
    <div className="p-4 bg-muted/50 min-h-screen">
      <header role="banner">
        <DealComparisonHeader
          viewMode={viewMode}
          setViewMode={setViewMode}
          onSave={handleSave}
          onExport={handleExport}
          saveStatus={saveStatus}
          setSaveStatus={setSaveStatus}
        />
      </header>

      <nav aria-label="Analysis controls">
        <ScenarioToolbar scenario={scenario} onChange={handleScenarioChange} onReset={resetScenario} />
      </nav>

      <main role="main" aria-label="Deal comparison analysis">
        <aside aria-label="Column configuration" className="mb-4">
          <ColumnConfigPanel
            availableColumns={availableColumns}
            visibleColumns={visibleColumns}
            pinned={pinned}
            onChangeVisible={setVisibleColumns}
            onPin={handlePin}
            onReorder={handleReorder}
            onSavePreset={handleSavePreset}
            onApplyPreset={handleApplyPreset}
            presets={presets}
          />
        </aside>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4" aria-label="Deal comparison content">
          <div className="lg:col-span-2 space-y-3">
            <article className="border rounded p-3 bg-white" aria-labelledby="comparison-grid-title">
              <h1 id="comparison-grid-title" className="text-lg font-semibold mb-2">Deal Comparison Grid</h1>
              <DealComparisonGrid
                deals={computedDeals}
                viewMode={viewMode}
                // Future props: columns, pinned, scenario, heatmaps, cell renderers
              />

              <fieldset className="flex flex-wrap gap-2 mt-4" aria-label="Deal comparison actions">
                <legend className="sr-only">Deal comparison actions</legend>
                {deals.slice(0, 6).map((d) => (
                  <Button 
                    key={d.id} 
                    size="sm" 
                    variant="secondary" 
                    onClick={() => setSelectedDealId(d.id)}
                    aria-label={`Compare ${currentDeal?.name || currentDeal?.id} with ${d.name || d.id}`}
                  >
                    Compare {currentDeal?.name || currentDeal?.id} ↔ {d.name || d.id}
                  </Button>
                ))}
              </fieldset>
            </article>
          </div>
          <aside className="lg:col-span-1" aria-label="Deal insights and recommendations">
            <Suspense fallback={<div className="text-xs text-muted-foreground" aria-live="polite">Loading insights…</div>}>
              <IntelligentDealInsights
                enable={state.featureFlags?.enableDealInsights}
                deal={currentDeal}
                candidates={candidates}
                stageBenchmarks={stageBenchmarks}
                onSelectComparison={(dealId) => setSelectedDealId(dealId)}
              />
            </Suspense>
          </aside>
        </section>
      </main>
    </div>
  );
}
