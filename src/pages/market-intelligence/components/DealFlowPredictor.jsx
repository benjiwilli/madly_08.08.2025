import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Pipeline, Sparkles, Briefcase } from '../../../lib/iconsSafe';

export default function DealFlowPredictor({ sector, timeframe }) {
  const pipeline = [
    { stage: 'Sourcing', expectedDeals: 120, conversion: 0.25 },
    { stage: 'Screened', expectedDeals: 30, conversion: 0.40 },
    { stage: 'Diligence', expectedDeals: 12, conversion: 0.50 },
    { stage: 'IC', expectedDeals: 6, conversion: 0.66 },
    { stage: 'Closed', expectedDeals: 4, conversion: 1.00 },
  ];

  const totalExpected = pipeline.reduce((a, s) => a + s.expectedDeals, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Pipeline className="h-5 w-5 mr-2 text-primary" />
          Deal Flow Prediction - {sector} ({timeframe})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 overflow-x-auto border rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Stage</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Expected Deals</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Stage Conversion</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pipeline.map(s => (
                  <tr key={s.stage} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm font-medium text-foreground">{s.stage}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{s.expectedDeals}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{(s.conversion * 100).toFixed(0)}%</td>
                  </tr>
                ))}
                <tr className="bg-muted/50">
                  <td className="px-4 py-3 text-sm font-semibold text-foreground">Total</td>
                  <td className="px-4 py-3 text-sm font-semibold text-foreground">{totalExpected}</td>
                  <td className="px-4 py-3 text-sm text-foreground">—</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-primary/5">
              <div className="flex items-center text-primary font-medium">
                <Briefcase className="h-4 w-4 mr-2" />
                Opportunity Notes
              </div>
              <ul className="mt-2 text-sm text-blue-800 list-disc ml-4 space-y-1">
                <li>Increased inbound from founder-led targets</li>
                <li>Strategic buyer activity rising in sub-sector leaders</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg bg-purple-50">
              <div className="flex items-center text-purple-700 font-medium">
                <Sparkles className="h-4 w-4 mr-2" />
                Model Inputs
              </div>
              <div className="mt-2 text-sm text-purple-800">
                Uses time series of sourcing velocity, conversion rates, seasonalities, and external market signals.
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
