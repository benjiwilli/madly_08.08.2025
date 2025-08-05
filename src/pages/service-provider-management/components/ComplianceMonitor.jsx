import React from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle } from 'lucide-react';

export default function ComplianceMonitor() {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-green-50 text-green-600">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Compliance Monitor</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Track compliance requirements and issues across service providers. Placeholder implementation to unblock the route.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Open Compliance Issues</div>
          <div className="text-2xl font-bold text-gray-900">3</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Upcoming Audits (30d)</div>
          <div className="text-2xl font-bold text-gray-900">2</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Overall Status</div>
          <div className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
            <CheckCircle className="w-4 h-4" /> Compliant
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-lg bg-yellow-50 border border-yellow-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
        <div className="text-sm text-yellow-800">
          Placeholder module. Replace with the full ComplianceMonitor when available.
        </div>
      </div>
    </div>
  );
}
