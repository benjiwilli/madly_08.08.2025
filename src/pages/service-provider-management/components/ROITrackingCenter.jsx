import React from 'react';
import { LineChart, TrendingUp, DollarSign, AlertTriangle } from 'lucide-react';

export default function ROITrackingCenter() {
  return (
    <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-teal-50 text-teal-600">
          <LineChart className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">ROI Tracking Center</h3>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Track realized and projected ROI for vendor initiatives. Placeholder implementation to unblock the route.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Current Quarter ROI</div>
          <div className="text-2xl font-bold text-foreground">18.4%</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Cumulative Savings</div>
          <div className="inline-flex items-center gap-1 text-emerald-600 text-xl font-bold">
            <DollarSign className="w-5 h-5" /> 2.1M
          </div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Trend</div>
          <div className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <TrendingUp className="w-4 h-4" /> Improving
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-lg bg-warning/5 border border-warning/20 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
        <div className="text-sm text-yellow-800">
          Placeholder module. Replace with the full ROITrackingCenter when available.
        </div>
      </div>
    </div>
  );
}
