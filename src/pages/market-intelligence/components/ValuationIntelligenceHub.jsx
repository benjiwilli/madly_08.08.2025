import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { CompactTable } from '../../../components/ui';
import { DollarSign, Scale, TrendingUp } from 'lucide-react';

export default function ValuationIntelligenceHub({ sector }) {
  const multiples = [
    { metric: 'EV/EBITDA', sectorAvg: 12.4, p25: 9.8, p75: 14.9, trend: 'flat' },
    { metric: 'EV/Revenue', sectorAvg: 3.2, p25: 2.1, p75: 4.5, trend: 'up' },
    { metric: 'P/E', sectorAvg: 18.6, p25: 15.2, p75: 22.3, trend: 'down' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Scale className="h-5 w-5 mr-2 text-emerald-600" />
          Valuation Intelligence - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CompactTable
          columns={[
            { header: 'Metric', key: 'metric' },
            { header: 'Sector Avg', key: 'sectorAvg', render: (v) => `${v}x` },
            { header: 'P25', key: 'p25', render: (v) => `${v}x` },
            { header: 'P75', key: 'p75', render: (v) => `${v}x` },
            { header: 'Trend', key: 'trend', render: (v) => (
              <span className={`px-2 py-0.5 rounded ${v === 'up' ? 'bg-success/10 text-green-800' : v === 'down' ? 'bg-destructive/10 text-red-800' : 'bg-muted text-foreground'}`}>{String(v).toUpperCase()}</span>
            ) },
          ]}
          rows={multiples}
        />
        <div className="mt-4 text-sm text-muted-foreground flex items-center">
          <DollarSign className="h-4 w-4 mr-2 text-emerald-600" />
          Real-time benchmarking of valuation bands with percentile context and directional signals.
        </div>
        <div className="mt-2 text-xs text-muted-foreground flex items-center">
          <TrendingUp className="h-3 w-3 mr-1" />
          Use alongside comps selection and precedent transaction filters.
        </div>
      </CardContent>
    </Card>
  );
}
