import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Brain, Sparkles, TrendingUp, AlertTriangle } from '../../../lib/iconsSafe';

export default function AIPoweredInsightsHub({ sector, timeframe }) {
  const insights = [
    {
      id: 'trend-shift',
      type: 'signal',
      title: 'Momentum Shift Detected',
      detail: `Short-term momentum in ${sector} improving with increased deal chatter`,
      confidence: 0.82,
      impact: 'medium'
    },
    {
      id: 'valuation-regime',
      type: 'valuation',
      title: 'Valuation Regime Stable',
      detail: 'EV/EBITDA multiples within 1 std dev of 3Y average',
      confidence: 0.76,
      impact: 'low'
    },
    {
      id: 'risk-flag',
      type: 'risk',
      title: 'Regulatory Attention Rising',
      detail: 'Policy proposals may affect near-term transaction timelines',
      confidence: 0.64,
      impact: 'medium'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Brain className="h-5 w-5 mr-2 text-purple-600" />
          AI-Powered Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {insights.map((i) => (
            <div key={i.id} className="p-4 rounded-lg border">
              <div className="flex items-center justify-between">
                <div className="font-medium text-gray-900">{i.title}</div>
                {i.type === 'risk' ? (
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                ) : (
                  <Sparkles className="h-4 w-4 text-purple-600" />
                )}
              </div>
              <div className="text-sm text-gray-600 mt-1">{i.detail}</div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-gray-500">Confidence: {(i.confidence * 100).toFixed(0)}%</span>
                <span className={`px-2 py-0.5 rounded ${
                  i.impact === 'high' ? 'bg-red-100 text-red-800' :
                  i.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>{i.impact.toUpperCase()}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-sm text-gray-600 flex items-center">
          <TrendingUp className="h-4 w-4 mr-2 text-purple-600" />
          ML models analyze multi-source signals to surface explainable insights for {sector} ({timeframe} window).
        </div>
      </CardContent>
    </Card>
  );
}
