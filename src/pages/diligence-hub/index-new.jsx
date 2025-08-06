import React, { useMemo, useState, useEffect } from "react";
import InsightPanel from "../../components/InsightPanel.jsx";
import CompsSummaryPanel from "../../components/CompsSummaryPanel.jsx";
import DiligenceHubErrorBoundary from "../../components/DiligenceHubErrorBoundary.jsx";
import DiligenceChecklist from "../../components/diligence/DiligenceChecklist.jsx";
import DocumentTracker from "../../components/diligence/DocumentTracker.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/Tabs.jsx";
import { 
  FileText, 
  CheckSquare, 
  AlertTriangle, 
  Clock,
  BarChart3,
  Target,
  MessageSquare
} from "lucide-react";

/**
 * Enhanced Diligence Hub
 * Comprehensive due diligence management platform with full toolkit functionality.
 * Integrates document management, checklist tracking, risk assessment, and financial analysis.
 */

const FEATURE_FINANCE_INSIGHTS = true;

// Example peers placeholder (replace with live data source when available)
const samplePeers = [
  { id: "PEER_A", sector: "SaaS", ev: 1500000000, revenue: 150000000, ebitda: 15000000, price: 25, eps: 1.25, flags: {} },
  { id: "PEER_B", sector: "SaaS", ev: 2000000000, revenue: 160000000, ebitda: 16000000, price: 30, eps: 1.50, flags: {} },
  { id: "PEER_C", sector: "Fin", ev: 800000000, revenue: 110000000, ebitda: 9000000, price: 18, eps: 0.9, flags: { nm: true } },
  { id: "PEER_D", sector: "SaaS", ev: 5000000000, revenue: 300000000, ebitda: 30000000, price: 90, eps: 3.0, flags: { outlier: true } }
];

export default function DiligenceHub() {
  return (
    <DiligenceHubErrorBoundary>
      <DiligenceHubContent />
    </DiligenceHubErrorBoundary>
  );
}

function DiligenceHubContent() {
  const [Finance, setFinance] = useState(null);
  const [financeLoading, setFinanceLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [srMessage, setSrMessage] = useState('');

  // Lazy load diligence components
  const DealSummary = React.lazy(() => import('../../components/diligence/DealSummary'));
  const RiskAssessment = React.lazy(() => import('../../components/diligence/RiskAssessment'));
  const QATracker = React.lazy(() => import('../../components/diligence/QATracker'));

  useEffect(() => {
    async function loadFinanceModules() {
      if (!FEATURE_FINANCE_INSIGHTS) {
        setFinanceLoading(false);
        return;
      }

      try {
        const [adapters, wacc, policy] = await Promise.all([
          import("../../finance/market/adapters.js").catch(() => null),
          import("../../finance/valuation-core/wacc.js").catch(() => null),
          import("../../finance/valuation-core/policy.js").catch(() => null)
        ]);
        
        if (adapters && wacc && policy) {
          setFinance({ ...adapters, ...wacc, ...policy });
        } else {
          console.warn("Some finance modules not available - running with limited functionality");
          setFinance(null);
        }
      } catch (e) {
        console.debug("Finance modules not available:", e);
        setFinance(null);
      } finally {
        setFinanceLoading(false);
      }
    }
    
    loadFinanceModules();
  }, []);

  const marketInputs = useMemo(() => {
    // Provide deterministic, synchronous placeholders; in production, prefer async loaders and state.
    if (!FEATURE_FINANCE_INSIGHTS || !Finance) {
      return { rf: 0.04, erp: 0.05, beta: 1.0 };
    }
    // Use seeded fallbacks from adapters to ensure stable local development behavior.
    const rf = 0.04; // Finance.getRiskFreeRate would be async; keep sync placeholder for the page
    const erp = 0.05; // ditto
    const beta = 1.1; // Finance.getSectorBetaFallback({ sector: "SaaS" });
    return { rf, erp, beta };
  }, [Finance]);

  const waccSummary = useMemo(() => {
    if (!FEATURE_FINANCE_INSIGHTS || !Finance) return null;
    try {
      const { computeWACC, makePolicy } = Finance;
      const policy = makePolicy({ precision: { display: 4, internal: 8 } });
      const out = computeWACC({
        rf: marketInputs.rf,
        beta: marketInputs.beta,
        erp: marketInputs.erp,
        costOfDebt: 0.06,
        taxRate: 0.25,
        targetLeverage: 0.2,
        policy
      });
      return { out, policy };
    } catch (e) {
      console.debug('WACC compute unavailable:', e);
      return null;
    }
  }, [marketInputs, Finance]);

  return (
    <div id="main-content" className="container mx-auto px-4 py-6" role="region" aria-label="Diligence Hub main content">
      {/* Screen reader live region for announcements */}
      <div id="sr-live-region" aria-live="polite" aria-atomic="true" className="sr-only">{srMessage}</div>
      
      <div className="space-y-6">
        {/* Main page header with proper heading hierarchy */}
        <header className="space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground dark:text-white">Diligence Hub</h1>
              <p className="text-lg text-muted-foreground dark:text-gray-300">
                Comprehensive due diligence management platform
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-primary/10 text-blue-800">
                <Clock className="h-3 w-3 mr-1" />
                In Progress
              </Badge>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setSrMessage(`Switched to ${v} tab`); }} className="w-full" aria-label="Diligence hub sections">
          <TabsList className="grid w-full grid-cols-6" aria-label="Primary diligence sections">
            <TabsTrigger value="overview" className="flex items-center space-x-2" aria-controls="tab-overview" aria-selected={activeTab==='overview'}>
              <Target className="h-4 w-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="checklist" className="flex items-center space-x-2" aria-controls="tab-checklist" aria-selected={activeTab==='checklist'}>
              <CheckSquare className="h-4 w-4" />
              <span>Checklist</span>
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center space-x-2" aria-controls="tab-documents" aria-selected={activeTab==='documents'}>
              <FileText className="h-4 w-4" />
              <span>Documents</span>
            </TabsTrigger>
            <TabsTrigger value="risks" className="flex items-center space-x-2" aria-controls="tab-risks" aria-selected={activeTab==='risks'}>
              <AlertTriangle className="h-4 w-4" />
              <span>Risks</span>
            </TabsTrigger>
            <TabsTrigger value="qa" className="flex items-center space-x-2" aria-controls="tab-qa" aria-selected={activeTab==='qa'}>
              <MessageSquare className="h-4 w-4" />
              <span>Q&A</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center space-x-2" aria-controls="tab-analytics" aria-selected={activeTab==='analytics'}>
              <BarChart3 className="h-4 w-4" />
              <span>Analytics</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Content */}
          <TabsContent id="tab-overview" value="overview" className="mt-6" aria-busy={activeTab==='overview' ? undefined : false}>
            <React.Suspense fallback={
              <div className="flex items-center justify-center p-8" aria-busy="true" aria-live="polite">
                <div className="animate-spin motion-reduce:animate-pulse rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            }>
              <DealSummary dealId="DEAL-001" />
            </React.Suspense>
          </TabsContent>

          <TabsContent id="tab-checklist" value="checklist" className="mt-6" aria-busy={activeTab==='checklist' ? undefined : false}>
            <React.Suspense fallback={
              <div className="flex items-center justify-center p-8" aria-busy="true" aria-live="polite">
                <div className="animate-spin motion-reduce:animate-pulse rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            }>
              <DiligenceChecklist dealId="DEAL-001" />
            </React.Suspense>
          </TabsContent>

          <TabsContent id="tab-documents" value="documents" className="mt-6" aria-busy={activeTab==='documents' ? undefined : false}>
            <React.Suspense fallback={
              <div className="flex items-center justify-center p-8" aria-busy="true" aria-live="polite">
                <div className="animate-spin motion-reduce:animate-pulse rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            }>
              <DocumentTracker dealId="DEAL-001" />
            </React.Suspense>
          </TabsContent>

          <TabsContent id="tab-risks" value="risks" className="mt-6" aria-busy={activeTab==='risks' ? undefined : false}>
            <React.Suspense fallback={
              <div className="flex items-center justify-center p-8" aria-busy="true" aria-live="polite">
                <div className="animate-spin motion-reduce:animate-pulse rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            }>
              <RiskAssessment dealId="DEAL-001" />
            </React.Suspense>
          </TabsContent>

          <TabsContent id="tab-qa" value="qa" className="mt-6" aria-busy={activeTab==='qa' ? undefined : false}>
            <React.Suspense fallback={
              <div className="flex items-center justify-center p-8" aria-busy="true" aria-live="polite">
                <div className="animate-spin motion-reduce:animate-pulse rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            }>
              <QATracker dealId="DEAL-001" />
            </React.Suspense>
          </TabsContent>

          <TabsContent id="tab-analytics" value="analytics" className="mt-6" aria-busy={activeTab==='analytics' ? (financeLoading ? true : undefined) : false}>
            {/* Finance Insights Section */}
            {FEATURE_FINANCE_INSIGHTS && (
              <section className="space-y-4" aria-labelledby="finance-insights-heading">
                <div className="border border-border dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800 shadow-sm">
                  <h2 id="finance-insights-heading" className="text-xl font-semibold mb-3 text-foreground dark:text-white">
                    Financial Analytics & Insights
                  </h2>
                  {financeLoading ? (
                    <div className="flex items-center space-x-3 p-4" aria-busy="true">
                      <div 
                        className="animate-spin motion-reduce:animate-pulse rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent"
                        role="status"
                        aria-label="Loading finance modules"
                      ></div>
                      <p className="text-sm text-muted-foreground dark:text-gray-400">Loading finance modules...</p>
                    </div>
                  ) : !Finance ? (
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md">
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        <strong>Notice:</strong> Valuation core modules not available. Running with limited functionality.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="p-4 bg-muted/50 dark:bg-gray-700 rounded-lg">
                          <h3 className="text-sm font-medium text-foreground dark:text-gray-300 mb-3">
                            Market Inputs
                          </h3>
                          <dl className="space-y-2">
                            <div className="flex justify-between">
                              <dt className="text-sm text-muted-foreground dark:text-gray-400">Risk-free rate:</dt>
                              <dd className="text-sm font-semibold text-foreground dark:text-white" title={`${(marketInputs.rf * 100).toFixed(4)}% exact risk-free rate`}>
                                {(marketInputs.rf * 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                              </dd>
                            </div>
                            <div className="flex justify-between">
                              <dt className="text-sm text-muted-foreground dark:text-gray-400">Equity risk premium:</dt>
                              <dd className="text-sm font-semibold text-foreground dark:text-white" title={`${(marketInputs.erp * 100).toFixed(4)}% exact equity risk premium`}>
                                {(marketInputs.erp * 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                              </dd>
                            </div>
                            <div className="flex justify-between">
                              <dt className="text-sm text-muted-foreground dark:text-gray-400">Beta:</dt>
                              <dd className="text-sm font-semibold text-foreground dark:text-white" title={`${marketInputs.beta.toFixed(4)} exact beta`}>
                                {marketInputs.beta.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </dd>
                            </div>
                          </dl>
                        </div>
                        {waccSummary && (
                          <div className="p-4 bg-primary/5 dark:bg-blue-900/20 rounded-lg">
                            <h3 className="text-sm font-medium text-foreground dark:text-gray-300 mb-3">
                              WACC Summary
                            </h3>
                            <dl className="space-y-2">
                              <div className="flex justify-between">
                                <dt className="text-sm text-muted-foreground dark:text-gray-400">Cost of equity (Ke):</dt>
                                <dd className="text-sm font-semibold text-blue-900 dark:text-blue-100" title={`${(waccSummary.out.ke * 100).toFixed(4)}% exact cost of equity`}>
                                  {(waccSummary.out.ke * 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                                </dd>
                              </div>
                              <div className="flex justify-between">
                                <dt className="text-sm text-muted-foreground dark:text-gray-400">Post-tax cost of debt:</dt>
                                <dd className="text-sm font-semibold text-blue-900 dark:text-blue-100" title={`${(waccSummary.out.kdPost * 100).toFixed(4)}% exact post-tax cost of debt`}>
                                  {(waccSummary.out.kdPost * 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                                </dd>
                              </div>
                              <div className="flex justify-between border-t border-primary/20 dark:border-blue-800 pt-2">
                                <dt className="text-sm font-medium text-foreground dark:text-gray-300">WACC:</dt>
                                <dd className="text-sm font-bold text-blue-900 dark:text-blue-100" title={`${(waccSummary.out.wacc * 100).toFixed(4)}% exact WACC`}>
                                  {(waccSummary.out.wacc * 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                                </dd>
                              </div>
                              <div className="text-xs text-muted-foreground dark:text-gray-400 pt-1" title={`Equity: ${(waccSummary.out.weights.equity * 100).toFixed(2)}%, Debt: ${(waccSummary.out.weights.debt * 100).toFixed(2)}%`}>
                                Capital structure: {(waccSummary.out.weights.equity * 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}% equity, {(waccSummary.out.weights.debt * 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}% debt
                              </div>
                            </dl>
                          </div>
                        )}
                      </div>

                      {/* Re-usable sensitivity section */}
                      <div className="border-t border-border dark:border-gray-700 pt-4">
                        <InsightPanel>
                          <p className="text-sm text-muted-foreground dark:text-gray-400">
                            Toggle the sensitivity analysis to generate a WACC × growth matrix with detailed policy and audit tracking.
                          </p>
                        </InsightPanel>
                      </div>

                      {/* Comps summary */}
                      <div className="border-t border-border dark:border-gray-700 pt-4">
                        <CompsSummaryPanel 
                          peers={samplePeers} 
                          metric="EV/Revenue" 
                          sector="SaaS" 
                          className="mt-2" 
                        />
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
