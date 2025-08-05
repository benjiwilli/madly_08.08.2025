import React from 'react';
import { FileText, Settings, AlertTriangle } from 'lucide-react';

export default function ContractOptimizer() {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
          <Settings className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Contract Optimizer</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Analyze and optimize vendor contracts for favorable terms and renewals. Placeholder implementation to unblock the route.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Contracts Reviewed</div>
          <div className="text-2xl font-bold text-gray-900">37</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Recommended Amendments</div>
          <div className="text-2xl font-bold text-gray-900">12</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-gray-500">Renewals Due (30d)</div>
          <div className="text-2xl font-bold text-gray-900">5</div>
        </div>
      </div>

      <div className="mt-6 p-4 rounded-lg bg-yellow-50 border border-yellow-200 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
        <div className="text-sm text-yellow-800">
          Placeholder module. Replace with the full ContractOptimizer when available.
        </div>
      </div>
    </div>
  );
}
