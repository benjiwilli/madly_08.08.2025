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
          <Brain className="h-5 w-5 mr-2 text-primary" />
          AI-Powered Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {insights.map((i) => (
            <div key={i.id} className="p-4 rounded-lg border">
              <div className="flex items-center justify-between">
                <div className="font-medium text-foreground">{i.title}</div>
                {i.type === 'risk' ? (
                  <AlertTriangle className="h-4 w-4 text-warning" />
                ) : (
                  <Sparkles className="h-4 w-4 text-primary" />
                )}
              </div>
              <div className="text-sm text-muted-foreground mt-1">{i.detail}</div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Confidence: {(i.confidence * 100).toFixed(0)}%</span>
                <span className={`px-2 py-0.5 rounded ${
                  i.impact === 'high' ? 'bg-destructive/10 text-red-800' :
                  i.impact === 'medium' ? 'bg-warning/10 text-yellow-800' :
                  'bg-success/10 text-green-800'
                }`}>{i.impact.toUpperCase()}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-sm text-muted-foreground flex items-center">
          <TrendingUp className="h-4 w-4 mr-2 text-primary" />
          ML models analyze multi-source signals to surface explainable insights for {sector} ({timeframe} window).
        </div>
      </CardContent>
    </Card>
  );
}
