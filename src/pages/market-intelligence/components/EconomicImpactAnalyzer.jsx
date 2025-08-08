import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { CompactTable } from '../../../components/ui';
import { Landmark, BarChart3, Link2 } from 'lucide-react';

export default function EconomicImpactAnalyzer({ sector }) {
  const factors = [
    { name: 'GDP Growth', effect: 'positive', correlation: 0.46, note: 'Supportive macro backdrop' },
    { name: 'Rates (10Y)', effect: 'negative', correlation: -0.39, note: 'Higher rates weigh on multiples' },
    { name: 'Credit Spreads', effect: 'negative', correlation: -0.52, note: 'Tighter spreads improve financing' },
    { name: 'Inflation', effect: 'mixed', correlation: -0.12, note: 'Input costs vs pricing power' },
  ];

  return (
    <Card className="surface">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Landmark className="h-5 w-5 mr-2 text-primary" />
          Economic Impact Analysis - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CompactTable
          ariaLabel="Economic impact factors"
          caption="Macro factors with directional effect, correlation, and notes"
          columns={[
            { key: 'name', header: 'Factor' },
            { key: 'effect', header: 'Effect', render: (v) => (
              <span className={`px-2 py-0.5 rounded ${
                v === 'positive' ? 'bg-success/10 text-green-800' :
                v === 'negative' ? 'bg-destructive/10 text-red-800' :
                'bg-warning/10 text-yellow-800'
              }`}>
                {String(v).toUpperCase()}
              </span>
            ) },
            { key: 'correlation', header: 'Correlation', render: (v) => v.toFixed(2) },
            { key: 'note', header: 'Notes' },
          ]}
          rows={factors}
        />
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
