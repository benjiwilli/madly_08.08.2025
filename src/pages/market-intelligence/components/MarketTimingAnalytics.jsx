import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Clock, LineChart, Calendar, AlertCircle } from 'lucide-react';

export default function MarketTimingAnalytics({ sector, timeframe }) {
  const signals = [
    { name: 'Seasonality', score: 0.68, detail: 'Q3 historically strongest for close rates', impact: 'medium' },
    { name: 'Liquidity', score: 0.74, detail: 'Debt markets favorable, spreads narrowing', impact: 'high' },
    { name: 'Volatility', score: 0.42, detail: 'Market volatility subdued vs 1Y avg', impact: 'low' },
    { name: 'Competition', score: 0.59, detail: 'Bid intensity elevated in growth assets', impact: 'medium' },
  ];

  const composite = (signals.reduce((a, s) => a + s.score, 0) / signals.length);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Clock className="h-5 w-5 mr-2 text-warning" />
          Market Timing Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <div className="p-4 rounded-lg bg-warning/5">
              <div className="text-sm text-yellow-800">
                Composite Timing Score for {sector} ({timeframe}):{' '}
                <span className="font-semibold">{(composite * 100).toFixed(0)} / 100</span>
              </div>
              <div className="mt-2 text-xs text-warning flex items-center">
                <AlertCircle className="h-3 w-3 mr-1" />
                Interpretation: Higher score indicates more favorable closing conditions over selected horizon.
              </div>
            </div>
            <div className="mt-4 overflow-x-auto border rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Signal</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Impact</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Detail</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {signals.map(s => (
                    <tr key={s.name} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">{s.name}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{(s.score * 100).toFixed(0)}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-0.5 rounded ${
                          s.impact === 'high' ? 'bg-success/10 text-green-800' :
                          s.impact === 'medium' ? 'bg-warning/10 text-yellow-800' :
                          'bg-muted text-foreground'
                        }`}>
                          {s.impact.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{s.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-muted/50">
              <div className="flex items-center text-foreground font-medium">
                <LineChart className="h-4 w-4 mr-2" />
                90-Day Outlook
              </div>
              <div className="mt-2 text-sm text-foreground">
                Expect steady closings with marginal improvement in pricing power in top quartile assets.
              </div>
            </div>
            <div className="p-4 rounded-lg bg-primary/5">
              <div className="flex items-center text-primary font-medium">
                <Calendar className="h-4 w-4 mr-2" />
                Windows
              </div>
              <ul className="mt-2 text-sm text-blue-800 list-disc ml-4 space-y-1">
                <li>Next 4-6 weeks: favorable</li>
                <li>Post-earnings: neutral</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
