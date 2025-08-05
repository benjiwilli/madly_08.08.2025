import React from 'react';
import { Leaf, Recycle, Droplets, Factory, Award, BarChart3 } from 'lucide-react';

const ESGMetric = ({ icon: Icon, label, value, sub, color = 'text-green-600', bg = 'bg-green-50' }) => (
  <div className="p-4 border border-gray-200 rounded-lg">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${bg}`}>
        <Icon className={color} size={18} />
      </div>
      <div>
        <p className="text-sm text-gray-600">{label}</p>
        <p className="text-xl font-semibold text-gray-900">{value}</p>
        {sub && <p className="text-xs text-gray-500">{sub}</p>}
      </div>
    </div>
  </div>
);

const ESGReportingHub = () => {
  const policies = [
    { id: 'p1', name: 'ESG Investment Policy', status: 'current', updated: '2025-01-10' },
    { id: 'p2', name: 'Responsible Investment Guidelines', status: 'current', updated: '2024-11-05' },
    { id: 'p3', name: 'Exclusions List', status: 'current', updated: '2025-01-02' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900">ESG Reporting</h2>
        <p className="text-gray-600 mt-1">Sustainability impact and ESG performance metrics</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <ESGMetric icon={Leaf} label="Portfolio ESG Score" value="AA-" sub="MSCI-style composite" />
        <ESGMetric icon={Recycle} label="Carbon Intensity" value="-12.4%" sub="YoY portfolio reduction" color="text-blue-600" bg="bg-blue-50" />
        <ESGMetric icon={Droplets} label="Water Usage" value="-6.2%" sub="YoY reduction" color="text-cyan-600" bg="bg-cyan-50" />
        <ESGMetric icon={Factory} label="Scope 1/2 Coverage" value="92%" sub="Companies reporting" color="text-purple-600" bg="bg-purple-50" />
      </div>

      {/* Policies and Certifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Policies & Frameworks</h3>
          <div className="divide-y divide-gray-200">
            {policies.map(p => (
              <div key={p.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{p.name}</p>
                  <p className="text-xs text-gray-500">Updated {p.updated}</p>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Certifications</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Award className="text-amber-600" size={18} />
              <div>
                <p className="text-sm font-medium text-gray-900">PRI Signatory</p>
                <p className="text-xs text-gray-600">A+ Strategy & Governance</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Award className="text-emerald-600" size={18} />
              <div>
                <p className="text-sm font-medium text-gray-900">SASB Reporting</p>
                <p className="text-xs text-gray-600">Key metrics across sectors</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Placeholder for charts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <BarChart3 size={48} className="mx-auto text-gray-400 mb-2" />
        <p className="text-sm text-gray-600">ESG trend and factor attribution charts placeholder. Connect to ESG data provider APIs.</p>
      </div>
    </div>
  );
};

export default ESGReportingHub;
