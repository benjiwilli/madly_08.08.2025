import React, { useMemo } from "react";
import { computeDealScore, suggestComparisons, generateDueDiligenceChecklist, predictTimelineRisk, useAIDealAnalysis } from "../../../utils/ai-ml";

/**
 * IntelligentDealInsights (client-only baseline)
 * - Real-time deal scoring and risk assessment
 * - Matching and comparison suggestions
 * - Automated due diligence checklist
 * - Predictive timeline and milestones risk
 *
 * Props:
 * - deal: current deal object { id, stage, growth, margin, churn, size, budgetVariance, history }
 * - candidates: array of other deals for comparison [{ id, size, growth, margin, churn }]
 * - stageBenchmarks: optional { stageName: days }
 * - enable: boolean flag to show/hide (gated by feature flags upstream)
 */
export default function IntelligentDealInsights({
  deal = {},
  candidates = [],
  stageBenchmarks = {},
  enable = true,
  onSelectComparison,
}) {
  const scoring = useMemo(() => {
    if (!enable) return null;
    try {
      return computeDealScore(deal);
    } catch (error) {
      console.warn("Error computing deal score:", error);
      return null;
    }
  }, [enable, deal]);
  
  const comparisons = useMemo(() => {
    if (!enable) return [];
    try {
      return suggestComparisons(deal, candidates).slice(0, 5);
    } catch (error) {
      console.warn("Error suggesting comparisons:", error);
      return [];
    }
  }, [enable, deal, candidates]);
  
  const checklist = useMemo(() => {
    if (!enable) return [];
    try {
      return generateDueDiligenceChecklist(deal, {});
    } catch (error) {
      console.warn("Error generating checklist:", error);
      return [];
    }
  }, [enable, deal]);
  const timeline = useMemo(() => {
    if (!enable || !deal.history || !Array.isArray(deal.history)) return null;
    try {
      // Convert history to milestones format expected by predictTimelineRisk
      const milestones = deal.history.map(h => ({
        status: h.status === 'completed' ? 'completed' : 'active',
        complexity: h.stage === 'negotiation' ? 'high' : h.stage === 'diligence' ? 'medium' : 'low',
        dependencies: []
      }));
      return predictTimelineRisk(milestones, stageBenchmarks);
    } catch (error) {
      console.warn("Error predicting timeline risk:", error);
      return null;
    }
  }, [enable, deal, stageBenchmarks]);
  const aiAnalysis = useAIDealAnalysis(deal, { stageBenchmarks, comparableDeals: candidates });
  
  const aiBundle = useMemo(() => (enable ? aiAnalysis : null), [enable, aiAnalysis]);
  
  // Use AI analysis data if available, otherwise fall back to individual calculations
  const finalScoring = scoring || aiAnalysis?.scoring;
  const finalComparisons = comparisons.length > 0 ? comparisons : (aiAnalysis?.comparisons || []);
  const finalChecklist = checklist.length > 0 ? checklist : (aiAnalysis?.checklist || []);
  const finalTimeline = timeline || aiAnalysis?.riskAssessment;

  if (!enable) return null;

  return (
    <div className="border rounded-md p-4 bg-white shadow-sm space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Intelligent Deal Insights</h3>
          <p className="text-xs text-muted-foreground">Client-only baseline heuristics</p>
        </div>
        {finalScoring && (
          <div className="text-right">
            <div className="text-sm">
              Score: <span className="font-semibold">{Math.round(scoring.overall || 0)}</span> / 100
            </div>
            <div className="text-xs">
              Risk:{" "}
              <span
                className={
                  (scoring.confidence?.level || "medium") === "low"
                    ? "text-success"
                    : (scoring.confidence?.level || "medium") === "medium"
                    ? "text-amber-600"
                    : "text-destructive"
                }
              >
                {scoring.confidence?.level || "medium"}
              </span>
            </div>
          </div>
        )}
      </header>

      {finalScoring && finalScoring.breakdown && (
        <section>
          <h4 className="text-sm font-medium mb-2">Top Factors</h4>
          <ul className="text-xs grid grid-cols-2 gap-2">
            {Object.entries(finalScoring.breakdown).slice(0, 4).map(([key, value]) => (
              <li key={key} className="flex items-center justify-between border rounded px-2 py-1">
                <span className="capitalize">{key}</span>
                <span className="text-muted-foreground">{typeof value === 'number' ? `${Math.round(value * 100)}%` : String(value)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {finalComparisons.length > 0 && (
        <section>
          <h4 className="text-sm font-medium mb-2">Suggested Comparisons</h4>
          <div className="flex flex-wrap gap-2">
            {finalComparisons.map((c, index) => (
              <button
                key={c.deal?.id || c.dealId || `comparison-${index}`}
                className="text-xs px-2 py-1 border rounded hover:bg-muted/50"
                onClick={() => onSelectComparison?.(c.deal?.id || c.dealId)}
                title={c.recommendation || c.reason}
              >
                {c.deal?.id || c.dealId} <span className="text-muted-foreground">({c.similarity?.toFixed(2) || '0.00'})</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {finalChecklist.length > 0 && (
        <section>
          <h4 className="text-sm font-medium mb-2">Due Diligence Checklist</h4>
          <ul className="text-xs space-y-1">
            {finalChecklist.map((it) => (
              <li key={it.item || it.id || `checklist-${it.item?.substring(0, 20)}`} className="flex items-center justify-between border rounded px-2 py-1">
                <span>{it.item}</span>
                <span
                  className={
                    it.priority === "high"
                      ? "text-destructive"
                      : it.priority === "medium"
                      ? "text-amber-600"
                      : "text-success"
                  }
                >
                  {it.priority}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {finalTimeline && (
        <section>
          <h4 className="text-sm font-medium mb-2">Timeline Risk</h4>
          <div className="text-xs flex items-center gap-3">
            <div>
              Risk:{" "}
              <span
                className={
                  finalTimeline.riskLevel === "Low"
                    ? "text-success"
                    : finalTimeline.riskLevel === "Medium"
                    ? "text-amber-600"
                    : "text-destructive"
                }
              >
                {finalTimeline.riskLevel}
              </span>
            </div>
            {finalTimeline.riskFactors?.length > 0 && (
              <div className="text-muted-foreground">Factors: {finalTimeline.riskFactors.slice(0, 2).join(", ")}</div>
            )}
          </div>
        </section>
      )}

      {aiBundle?.insights?.length > 0 && (
        <section>
          <h4 className="text-sm font-medium mb-2">AI Suggested Actions</h4>
          <ul className="text-xs space-y-1">
            {aiBundle.insights.slice(0, 3).map((insight) => (
              <li key={insight.id || insight.message?.substring(0, 30) || `insight-${Math.random()}`} className="flex items-center justify-between border rounded px-2 py-1">
                <span>{insight.message}</span>
                <span
                  className={
                    insight.priority === "high"
                      ? "text-destructive"
                      : insight.priority === "medium"
                      ? "text-amber-600"
                      : "text-success"
                  }
                >
                  {insight.priority}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
