import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { CompactTable } from '../../../components/ui';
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
    <Card className="surface">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Pipeline className="h-5 w-5 mr-2 text-primary" />
          Deal Flow Prediction - {sector} ({timeframe})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <CompactTable
              ariaLabel="Deal flow prediction by stage"
              caption="Pipeline stages with expected deals and conversion rates"
              columns={[
                { key: 'stage', header: 'Stage' },
                { key: 'expectedDeals', header: 'Expected Deals' },
                { key: 'conversion', header: 'Stage Conversion', render: (v) => `${(v * 100).toFixed(0)}%` },
              ]}
              rows={pipeline}
            />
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
