import React, { useState, useEffect } from 'react';
import { Clock, TrendingUp, TrendingDown, Calendar, AlertTriangle, CheckCircle2, BarChart3, LineChart, Globe, Activity } from 'lucide-react';

/**
 * Market Timing Analyzer
 * Optimal exit timing and market condition assessment
 */
export default function MarketTimingAnalyzer({ 
  marketAnalysis, 
  processTimeline, 
  performanceMetrics,
  onTimingUpdate, 
  onMarketUpdate,
  intelligenceEnabled = true,
  fullScreen = false 
}) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('12_months');
  const [marketConditions, setMarketConditions] = useState('favorable');

  // Mock market timing data
  const timingAnalysis = {
    current_conditions: {
      overall_score: 82,
      market_sentiment: 'bullish',
      valuation_multiples: 'above_average',
      transaction_volume: 'high',
      exit_environment: 'favorable'
    },
    timing_windows: [
      {
        period: 'Q2 2024',
        score: 88,
        conditions: 'optimal',
        factors: ['Peak valuations', 'High buyer activity', 'Favorable regulations'],
        recommendation: 'Execute now'
      },
      {
        period: 'Q3-Q4 2024',
        score: 75,
        conditions: 'good',
        factors: ['Stable market', 'Continued interest', 'Seasonal patterns'],
        recommendation: 'Proceed with caution'
      },
      {
        period: 'Q1-Q2 2025',
        score: 65,
        conditions: 'moderate',
        factors: ['Market uncertainty', 'Economic headwinds', 'Election cycle'],
        recommendation: 'Monitor closely'
      }
    ],
    market_factors: [
      {
        factor: 'Industry Multiples',
        current: '12.5x',
        trend: 'increasing',
        impact: 'positive',
        confidence: 85
      },
      {
        factor: 'M&A Activity',
        current: 'High',
        trend: 'stable',
        impact: 'positive',
        confidence: 90
      },
      {
        factor: 'Interest Rates',
        current: '5.25%',
        trend: 'stabilizing',
        impact: 'neutral',
        confidence: 70
      },
      {
        factor: 'Credit Markets',
        current: 'Open',
        trend: 'tightening',
        impact: 'negative',
        confidence: 75
      }
    ]
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success dark:text-green-400';
    if (score >= 60) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
  };

  const getScoreBackground = (score) => {
    if (score >= 80) return 'bg-success/10 dark:bg-green-900/20';
    if (score >= 60) return 'bg-warning/10 dark:bg-yellow-900/20';
    return 'bg-destructive/10 dark:bg-red-900/20';
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="w-4 h-4 text-success" />;
      case 'decreasing': return <TrendingDown className="w-4 h-4 text-destructive" />;
      case 'stable': return <BarChart3 className="w-4 h-4 text-primary" />;
      default: return <LineChart className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'positive': return 'text-success dark:text-green-400';
      case 'negative': return 'text-destructive dark:text-red-400';
      case 'neutral': return 'text-muted-foreground dark:text-gray-400';
      default: return 'text-muted-foreground dark:text-gray-400';
    }
  };

  const containerClass = fullScreen 
    ? "space-y-6" 
    : "bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700";

  const content = (
    <div className={fullScreen ? "" : containerClass}>
      {!fullScreen && (
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
              <Clock className="w-6 h-6 text-primary" />
              Market Timing Analysis
            </h2>
            <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
              Optimal exit timing and market condition assessment
            </p>
          </div>
          {intelligenceEnabled && (
            <div className="bg-primary/5 dark:bg-blue-900/20 px-2 py-1 rounded text-xs font-medium text-primary dark:text-blue-300">
              Real-time Analysis
            </div>
          )}
        </div>
      )}

      {/* Current Market Conditions Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className={`p-4 rounded-lg ${getScoreBackground(timingAnalysis.current_conditions.overall_score)}`}>
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-5 h-5 text-primary" />
            <span className="font-medium text-foreground dark:text-white">Market Score</span>
          </div>
          <div className={`text-2xl font-bold ${getScoreColor(timingAnalysis.current_conditions.overall_score)}`}>
            {timingAnalysis.current_conditions.overall_score}/100
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400 capitalize">
            {timingAnalysis.current_conditions.exit_environment}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 dark:bg-gray-900/50">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-success" />
            <span className="font-medium text-foreground dark:text-white">Sentiment</span>
          </div>
          <div className="text-lg font-semibold text-foreground dark:text-white capitalize">
            {timingAnalysis.current_conditions.market_sentiment}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">
            Market outlook
          </div>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 dark:bg-gray-900/50">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            <span className="font-medium text-foreground dark:text-white">Multiples</span>
          </div>
          <div className="text-lg font-semibold text-foreground dark:text-white capitalize">
            {timingAnalysis.current_conditions.valuation_multiples.replace('_', ' ')}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">
            vs. historical
          </div>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 dark:bg-gray-900/50">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-5 h-5 text-warning" />
            <span className="font-medium text-foreground dark:text-white">Activity</span>
          </div>
          <div className="text-lg font-semibold text-foreground dark:text-white capitalize">
            {timingAnalysis.current_conditions.transaction_volume}
          </div>
          <div className="text-sm text-muted-foreground dark:text-gray-400">
            Transaction volume
          </div>
        </div>
      </div>

      {/* Timing Windows */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Optimal Timing Windows</h3>
        <div className="space-y-4">
          {timingAnalysis.timing_windows.map((window, idx) => (
            <div key={window?.period || idx} className="border border-border dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary" />
                  <h4 className="font-semibold text-foreground dark:text-white">{window.period}</h4>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${getScoreBackground(window.score)} ${getScoreColor(window.score)}`}>
                    Score: {window.score}
                  </div>
                </div>
                <div className="text-sm font-medium text-foreground dark:text-white capitalize">
                  {window.conditions}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-foreground dark:text-gray-300">Key Factors:</span>
                  <ul className="mt-1 space-y-1">
                    {window.factors.map((factor, factorIdx) => (
                      <li key={factorIdx} className="text-sm text-muted-foreground dark:text-gray-400 flex items-center gap-2">
                        <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="text-sm font-medium text-foreground dark:text-gray-300">Recommendation:</span>
                  <p className="mt-1 text-sm text-foreground dark:text-white font-medium">
                    {window.recommendation}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Market Factors Analysis */}
      <div>
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Market Factors Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {timingAnalysis.market_factors.map((factor, idx) => (
            <div key={factor?.factor || idx} className="border border-border dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-foreground dark:text-white">{factor.factor}</h4>
                <div className="flex items-center gap-2">
                  {getTrendIcon(factor.trend)}
                  <span className={`text-sm font-medium ${getImpactColor(factor.impact)} capitalize`}>
                    {factor.impact}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Current Value:</span>
                  <span className="font-medium text-foreground dark:text-white">{factor.current}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Trend:</span>
                  <span className="font-medium text-foreground dark:text-white capitalize">{factor.trend}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Confidence:</span>
                  <span className={`font-medium ${getScoreColor(factor.confidence)}`}>{factor.confidence}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {intelligenceEnabled && (
        <div className="mt-6 p-4 bg-primary/5 dark:bg-blue-900/20 rounded-lg border border-primary/20 dark:border-blue-800">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-primary" />
            <h4 className="font-medium text-blue-900 dark:text-blue-100">AI Timing Recommendation</h4>
          </div>
          <p className="text-sm text-blue-800 dark:text-blue-200">
            Based on current market analysis, the optimal exit window is Q2 2024 with an 88% timing score. 
            Key drivers include peak industry valuations, high buyer activity, and favorable regulatory environment. 
            Recommend accelerating process preparation to capitalize on current market conditions.
          </p>
        </div>
      )}

      {/* Quick Actions */}
      {!fullScreen && (
        <div className="flex flex-wrap gap-2 mt-6">
          <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
            <Calendar className="w-4 h-4" />
            Update Timeline
          </button>
          <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
            <LineChart className="w-4 h-4" />
            Scenario Planning
          </button>
          <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
            <Globe className="w-4 h-4" />
            Market Research
          </button>
        </div>
      )}
    </div>
  );

  return fullScreen ? (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground dark:text-white flex items-center gap-3">
              <Clock className="w-8 h-8 text-primary" />
              Market Timing Analytics
            </h1>
            <p className="text-muted-foreground dark:text-gray-400 mt-2">
              Comprehensive market timing analysis and optimal exit window identification
            </p>
          </div>
          {intelligenceEnabled && (
            <div className="bg-primary/5 dark:bg-blue-900/20 px-3 py-2 rounded-lg text-sm font-medium text-primary dark:text-blue-300">
              Real-time Market Intelligence
            </div>
          )}
        </div>
      </div>
      {content}
    </div>
  ) : content;
}
