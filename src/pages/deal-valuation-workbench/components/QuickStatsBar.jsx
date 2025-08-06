import React, { useMemo, useEffect, useState } from "react";
import { computeDealScore } from "../../../utils/ai-ml";
import { useUserPrefs } from "../../../contexts/UserPrefsContext";
import Icon from "../../../components/AppIcon";
import PropTypes from 'prop-types';

class QuickStatsErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('QuickStats calculation error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full bg-background p-6">
          <div className="text-center">
            <Icon name="AlertTriangle" size={24} className="text-red-500 mx-auto mb-2" />
            <p className="text-destructive">Unable to load financial metrics</p>
            <button 
              onClick={() => this.setState({ hasError: false })}
              className="mt-2 px-4 py-2 text-sm bg-destructive/5 text-destructive rounded-md hover:bg-destructive/10"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * QuickStatsBar
 * Displays key financial metrics for the CPP deal valuation
 * Expects a `deal` prop with financial data from the CPP case study
 */
function QuickStatsBar({ deal = {}, rightContent = null }) {
  const { state } = useUserPrefs();
  const enable = state.featureFlags.enableDealInsights;

  // Compute scoring asynchronously to avoid Promise in render
  const [scoring, setScoring] = useState(null);
  useEffect(() => {
    let mounted = true;
    if (enable) {
      (async () => {
        try {
          const result = await computeDealScore(deal);
          if (mounted) setScoring(result);
        } catch (e) {
          console.warn("Error computing deal score:", e);
          if (mounted) setScoring(null);
        }
      })();
    } else {
      setScoring(null);
    }
    return () => {
      mounted = false;
    };
  }, [enable, deal]);

  // Calculate key metrics dynamically based on modelData with safe math operations
  const metrics = useMemo(() => {
    try {
      if (!deal || typeof deal !== 'object') return {};
      
      // Safe numeric extraction with validation
      const safeNumber = (value, defaultVal = 0) => {
        const num = parseFloat(value);
        return isNaN(num) || !isFinite(num) ? defaultVal : num;
      };
      
      const adjustedEBITDA = safeNumber(deal.adjustedEBITDA);
      const ebitdaMultiple = safeNumber(deal.ebitdaMultiple);
      // Tolerate strings with commas or currency symbols for proceeds too
      const cashProceeds = safeNumber(deal.cashProceeds);
      const equityProceeds = safeNumber(deal.equityProceeds);
      
      // Calculate enterprise value with overflow protection
      const enterpriseValue = adjustedEBITDA * ebitdaMultiple;
      if (!isFinite(enterpriseValue) || enterpriseValue > Number.MAX_SAFE_INTEGER) {
        throw new Error('Enterprise value calculation overflow');
      }
      
      const equityValue = enterpriseValue * 0.6; // Assume 60% equity value
      
      return {
        enterpriseValue: safeNumber(enterpriseValue),
        equityValue: safeNumber(equityValue),
        adjustedEBITDA,
        ebitdaMultiple,
        grossMargin: safeNumber(deal.grossMargin),
        ebitdaMargin: safeNumber(deal.ebitdaMargin),
        cashProceeds,
        equityProceeds
      };
    } catch (error) {
      console.error('Metrics calculation error:', error);
      return {};
    }
  }, [deal]);

  return (
    <QuickStatsErrorBoundary>
      <div className="w-full">
        <div className="flex items-center justify-between gap-4 mb-4">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Icon name="BarChart3" size={16} className="text-primary" />
              <h3 className="text-base font-semibold text-foreground">Key Metrics</h3>
            </div>
            <div className="h-4 w-px bg-border" />
            <span className="text-xs text-muted-foreground">Live valuation summary</span>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
              Run Analysis
            </button>
            <button className="px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 transition-colors">
              Save
            </button>
            {rightContent && (
              <div className="flex items-center gap-2">
                {rightContent}
              </div>
            )}
          </div>
        </div>

        {/* Financial Metrics - Horizontal layout for better prominence */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {/* Enterprise Value */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/50 p-4 rounded-lg border border-primary/20 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2">
              <Icon name="DollarSign" size={14} className="text-primary" />
              <span className="text-xs font-medium text-primary dark:text-blue-300 uppercase tracking-wide">
                Enterprise Value
              </span>
            </div>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              ${metrics.enterpriseValue ? (metrics.enterpriseValue / 1000).toFixed(1) : '0.0'}M
            </div>
          </div>
          
          {/* Equity Value */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/50 p-4 rounded-lg border border-success/20 dark:border-green-800">
            <div className="flex items-center gap-2 mb-2">
              <Icon name="Target" size={14} className="text-success" />
              <span className="text-xs font-medium text-success dark:text-green-300 uppercase tracking-wide">
                Equity Value
              </span>
            </div>
            <div className="text-2xl font-bold text-green-900 dark:text-green-100">
              ${metrics.equityValue ? (metrics.equityValue / 1000).toFixed(1) : '0.0'}M
            </div>
          </div>
          
          {/* EBITDA */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/50 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-2 mb-2">
              <Icon name="TrendingUp" size={14} className="text-primary" />
              <span className="text-xs font-medium text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                Adj. EBITDA
              </span>
            </div>
            <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
              ${metrics.adjustedEBITDA ? (metrics.adjustedEBITDA / 1000).toFixed(1) : '0.0'}M
            </div>
          </div>
          
          {/* Multiple */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/50 dark:to-orange-900/50 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
            <div className="flex items-center gap-2 mb-2">
              <Icon name="Calculator" size={14} className="text-warning" />
              <span className="text-xs font-medium text-orange-700 dark:text-orange-300 uppercase tracking-wide">
                EV Multiple
              </span>
            </div>
            <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
              {metrics.ebitdaMultiple ? metrics.ebitdaMultiple.toFixed(1) : '0.0'}x
            </div>
          </div>
          
          {/* EBITDA Margin */}
          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950/50 dark:to-indigo-900/50 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-center gap-2 mb-2">
              <Icon name="Percent" size={14} className="text-primary" />
              <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
                EBITDA Margin
              </span>
            </div>
            <div className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">
              {metrics.ebitdaMargin ? metrics.ebitdaMargin.toFixed(1) : '0.0'}%
            </div>
          </div>
        </div>

        {/* Deal Score & Risk Analysis (if enabled) */}
        {enable && scoring && (
          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Icon name="Target" size={14} className="text-primary" />
                  <span className="text-sm font-medium text-foreground">Deal Assessment</span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="surface-flat px-3 py-2 rounded-md">
                    <span className="text-xs text-muted-foreground">Score</span>
                    <div className="text-lg font-semibold text-foreground">{scoring.score}</div>
                  </div>
                  
                  <div className={`px-3 py-2 rounded-md border ${
                    scoring.riskLevel === "low"
                      ? "border-success/20 text-success bg-success/5"
                      : scoring.riskLevel === "medium"
                      ? "border-amber-200 text-amber-700 bg-amber-50"
                      : "border-destructive/20 text-destructive bg-destructive/5"
                  }`}>
                    <span className="text-xs font-medium">Risk Level</span>
                    <div className="text-sm font-semibold capitalize">{scoring.riskLevel}</div>
                  </div>
                </div>
              </div>
              
              {/* Risk Breakdown Tooltip */}
              <div className="text-xs text-muted-foreground">
                Factors: {scoring.breakdown.map((f) => f.factor).join(", ")}
              </div>
            </div>
          </div>
        )}
      </div>
    </QuickStatsErrorBoundary>
  );
}

QuickStatsBar.propTypes = {
  deal: PropTypes.oneOfType([
    PropTypes.object,
    PropTypes.array,
    PropTypes.string,
    PropTypes.number,
    PropTypes.bool
  ]),
  rightContent: PropTypes.node
};

QuickStatsBar.defaultProps = undefined;

export default React.memo(QuickStatsBar);
