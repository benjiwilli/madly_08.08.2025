import React from 'react';
import { DollarSign, TrendingDown, AlertTriangle } from 'lucide-react';

export default function CostOptimizationEngine() {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
          <DollarSign className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Cost Optimization Engine</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        This module analyzes vendor spend to identify savings opportunities. Placeholder implementation is included to unblock the route.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Projected Annual Savings</div>
          <div className="text-2xl font-bold text-gray-900">$420,000</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Top Category</div>
          <div className="text-2xl font-bold text-gray-900">IT Services</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Trend</div>
          <div className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <TrendingDown className="w-4 h-4" /> -3.4%
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-lg bg-yellow-50 border border-yellow-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
        <div className="text-sm text-yellow-800">
          This is a placeholder module. Replace with the full CostOptimizationEngine when available.
        </div>
      </div>
    </div>
  );
}
