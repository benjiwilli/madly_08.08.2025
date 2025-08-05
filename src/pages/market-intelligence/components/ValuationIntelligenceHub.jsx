import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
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
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Metric</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sector Avg</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">P25</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">P75</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trend</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {multiples.map(m => (
                <tr key={m.metric} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{m.metric}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{m.sectorAvg}x</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{m.p25}x</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{m.p75}x</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-0.5 rounded ${
                      m.trend === 'up' ? 'bg-green-100 text-green-800' :
                      m.trend === 'down' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {m.trend.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-sm text-gray-600 flex items-center">
          <DollarSign className="h-4 w-4 mr-2 text-emerald-600" />
          Real-time benchmarking of valuation bands with percentile context and directional signals.
        </div>
        <div className="mt-2 text-xs text-gray-500 flex items-center">
          <TrendingUp className="h-3 w-3 mr-1" />
          Use alongside comps selection and precedent transaction filters.
        </div>
      </CardContent>
    </Card>
  );
}
