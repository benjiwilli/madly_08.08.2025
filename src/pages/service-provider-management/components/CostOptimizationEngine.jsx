import React from 'react';
import { DollarSign, TrendingDown, AlertTriangle } from 'lucide-react';

export default function CostOptimizationEngine() {
  return (
    <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
          <DollarSign className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Cost Optimization Engine</h3>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        This module analyzes vendor spend to identify savings opportunities. Placeholder implementation is included to unblock the route.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Projected Annual Savings</div>
          <div className="text-2xl font-bold text-foreground">$420,000</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Top Category</div>
          <div className="text-2xl font-bold text-foreground">IT Services</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Trend</div>
          <div className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <TrendingDown className="w-4 h-4" /> -3.4%
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-lg bg-warning/5 border border-warning/20 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
        <div className="text-sm text-yellow-800">
          This is a placeholder module. Replace with the full CostOptimizationEngine when available.
        </div>
      </div>
    </div>
  );
}
