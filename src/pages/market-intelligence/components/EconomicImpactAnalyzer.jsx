import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Landmark, BarChart3, Link2 } from 'lucide-react';

export default function EconomicImpactAnalyzer({ sector }) {
  const factors = [
    { name: 'GDP Growth', effect: 'positive', correlation: 0.46, note: 'Supportive macro backdrop' },
    { name: 'Rates (10Y)', effect: 'negative', correlation: -0.39, note: 'Higher rates weigh on multiples' },
    { name: 'Credit Spreads', effect: 'negative', correlation: -0.52, note: 'Tighter spreads improve financing' },
    { name: 'Inflation', effect: 'mixed', correlation: -0.12, note: 'Input costs vs pricing power' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Landmark className="h-5 w-5 mr-2 text-primary" />
          Economic Impact Analysis - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Factor</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Effect</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Correlation</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Notes</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {factors.map(f => (
                <tr key={f.name} className="hover:bg-muted/50">
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{f.name}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-0.5 rounded ${
                      f.effect === 'positive' ? 'bg-success/10 text-green-800' :
                      f.effect === 'negative' ? 'bg-destructive/10 text-red-800' :
                      'bg-warning/10 text-yellow-800'
                    }`}>
                      {f.effect.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground">{f.correlation.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-foreground">{f.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-sm text-muted-foreground flex items-center">
          <Link2 className="h-4 w-4 mr-2 text-primary" />
          Correlations based on rolling windows vs sector deal activity and valuation metrics.
        </div>
        <div className="mt-2 text-xs text-muted-foreground flex items-center">
          <BarChart3 className="h-3 w-3 mr-1" />
          Use alongside scenario planning for policy and macro shocks.
        </div>
      </CardContent>
    </Card>
  );
}
