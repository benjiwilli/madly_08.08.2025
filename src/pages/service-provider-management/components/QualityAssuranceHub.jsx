import React from 'react';
import { CheckCircle2, Star, AlertTriangle } from 'lucide-react';

export default function QualityAssuranceHub() {
  return (
    <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
          <Star className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Quality Assurance Hub</h3>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Monitor and improve quality across service providers. Placeholder implementation to unblock the route.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Avg. Quality Score</div>
          <div className="text-2xl font-bold text-foreground">92/100</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Open Issues</div>
          <div className="text-2xl font-bold text-foreground">7</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Resolved This Month</div>
          <div className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <CheckCircle2 className="w-4 h-4" /> 19
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-lg bg-warning/5 border border-warning/20 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
        <div className="text-sm text-yellow-800">
          Placeholder module. Replace with the full QualityAssuranceHub when available.
        </div>
      </div>
    </div>
  );
}
