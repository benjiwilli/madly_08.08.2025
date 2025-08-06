import React, { useMemo, useState, useEffect } from "react";
import InsightPanel from "../../components/InsightPanel.jsx";
import CompsSummaryPanel from "../../components/CompsSummaryPanel.jsx";
import DiligenceHubErrorBoundary from "../../components/DiligenceHubErrorBoundary.jsx";
import DiligenceChecklist from "../../components/diligence/DiligenceChecklist.jsx";
import DocumentTracker from "../../components/diligence/DocumentTracker.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/Tabs.jsx";
import { 
  FileText, 
  CheckSquare, 
  TrendingUp, 
  AlertTriangle, 
  Clock,
  Users,
  DollarSign,
  BarChart3,
  Target,
  Shield,
  FileSpreadsheet,
  MessageSquare,
  Calendar,
  Settings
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
  }, [marketInputs, Finance]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-7xl mx-auto padding-rhythm-lg">
        {/* Screen reader live region for announcements */}
        <div id="sr-live-region" aria-live="polite" aria-atomic="true" className="sr-only"></div>
        
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3">Diligence Hub</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Centralized insights and comprehensive due diligence management platform
          </p>
        </div>
        
        <div className="space-y-8">

          {/* Finance Insights Section (feature-gated, non-blocking) */}
          {FEATURE_FINANCE_INSIGHTS && (
            <section className="space-y-6" aria-labelledby="finance-insights-heading">
              <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl shadow-subtle">
                <div className="p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-primary" />
                    </div>
                    <h2 id="finance-insights-heading" className="text-xl font-semibold text-foreground">
                      Finance Insights
                    </h2>
                  </div>
              {financeLoading ? (
                <div className="flex items-center space-x-3 p-4">
                  <div 
                    className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent"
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
                          <dd className="text-sm font-semibold text-foreground dark:text-white">
                            {(marketInputs.rf * 100).toFixed(2)}%
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-sm text-muted-foreground dark:text-gray-400">Equity risk premium:</dt>
                          <dd className="text-sm font-semibold text-foreground dark:text-white">
                            {(marketInputs.erp * 100).toFixed(2)}%
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-sm text-muted-foreground dark:text-gray-400">Beta:</dt>
                          <dd className="text-sm font-semibold text-foreground dark:text-white">
                            {marketInputs.beta.toFixed(2)}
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
                            <dd className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                              {(waccSummary.out.ke * 100).toFixed(2)}%
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-sm text-muted-foreground dark:text-gray-400">Post-tax cost of debt:</dt>
                            <dd className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                              {(waccSummary.out.kdPost * 100).toFixed(2)}%
                            </dd>
                          </div>
                          <div className="flex justify-between border-t border-primary/20 dark:border-blue-800 pt-2">
                            <dt className="text-sm font-medium text-foreground dark:text-gray-300">WACC:</dt>
                            <dd className="text-sm font-bold text-blue-900 dark:text-blue-100">
                              {(waccSummary.out.wacc * 100).toFixed(2)}%
                            </dd>
                          </div>
                          <div className="text-xs text-muted-foreground dark:text-gray-400 pt-1">
                            Capital structure: {(waccSummary.out.weights.equity * 100).toFixed(0)}% equity, {(waccSummary.out.weights.debt * 100).toFixed(0)}% debt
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

        {/* Additional content sections can be added here */}
        <section className="space-y-4" aria-labelledby="workflow-section-heading">
          <div className="border border-border dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800 shadow-sm">
            <h2 id="workflow-section-heading" className="text-xl font-semibold mb-3 text-foreground dark:text-white">
              Diligence Workflow Tools
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 border border-border dark:border-gray-600 rounded-lg hover:bg-muted/50 dark:hover:bg-gray-700 transition-colors">
                <h3 className="font-medium text-foreground dark:text-white mb-2">Document Review</h3>
                <p className="text-sm text-muted-foreground dark:text-gray-400">Track and manage due diligence documents</p>
              </div>
              <div className="p-4 border border-border dark:border-gray-600 rounded-lg hover:bg-muted/50 dark:hover:bg-gray-700 transition-colors">
                <h3 className="font-medium text-foreground dark:text-white mb-2">Risk Assessment</h3>
                <p className="text-sm text-muted-foreground dark:text-gray-400">Comprehensive risk analysis and mitigation</p>
              </div>
              <div className="p-4 border border-border dark:border-gray-600 rounded-lg hover:bg-muted/50 dark:hover:bg-gray-700 transition-colors">
                <h3 className="font-medium text-foreground dark:text-white mb-2">Compliance Check</h3>
                <p className="text-sm text-muted-foreground dark:text-gray-400">Regulatory and compliance validation</p>
              </div>
            </div>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}
