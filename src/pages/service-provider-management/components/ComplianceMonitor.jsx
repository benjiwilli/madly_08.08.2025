import React from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle } from 'lucide-react';

export default function ComplianceMonitor() {
  return (
    <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-success/5 text-success">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Compliance Monitor</h3>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Track compliance requirements and issues across service providers. Placeholder implementation to unblock the route.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Open Compliance Issues</div>
          <div className="text-2xl font-bold text-foreground">3</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Upcoming Audits (30d)</div>
          <div className="text-2xl font-bold text-foreground">2</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">Overall Status</div>
          <div className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <CheckCircle className="w-4 h-4" /> Compliant
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-lg bg-warning/5 border border-warning/20 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
        <div className="text-sm text-yellow-800">
          Placeholder module. Replace with the full ComplianceMonitor when available.
        </div>
      </div>
    </div>
  );
}
