import React from 'react';
import { BarChart3, TrendingUp, AlertTriangle } from 'lucide-react';

export default function BenchmarkPricingAnalyzer() {
  return (
    <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/5 text-primary">
          <BarChart3 className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Benchmark Pricing Analyzer</h3>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Compare vendor pricing to market benchmarks. Placeholder implementation provided to unblock navigation.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Avg. Market Price</div>
          <div className="text-2xl font-bold text-foreground">$12,400</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Your Avg. Price</div>
          <div className="text-2xl font-bold text-foreground">$11,950</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Variance</div>
          <div className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <TrendingUp className="w-4 h-4" /> +3.6% better
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-lg bg-warning/5 border border-warning/20 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
        <div className="text-sm text-yellow-800">
          This is a placeholder. Replace with the full BenchmarkPricingAnalyzer module when available.
        </div>
      </div>
    </div>
  );
}
