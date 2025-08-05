import React from 'react';
import { Target, Search, Users, Filter, Sparkles, MapPin, Briefcase, Star } from 'lucide-react';
import Button from '../../../components/ui/Button';

const Badge = ({ children, color = 'bg-blue-100 text-blue-800' }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>{children}</span>
);

const Row = ({ prospect }) => (
  <div className="p-4 border-b border-gray-200 hover:bg-gray-50">
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
      <div className="md:col-span-4">
        <div className="font-medium text-gray-900">{prospect.name}</div>
        <div className="text-xs text-gray-600">{prospect.type} • {prospect.aum} AUM</div>
      </div>
      <div className="md:col-span-3 flex items-center gap-2">
        <MapPin size={14} className="text-gray-400" />
        <span className="text-sm text-gray-700">{prospect.region}</span>
      </div>
      <div className="md:col-span-2">
        <Badge color={prospect.priority === 'High' ? 'bg-green-100 text-green-800' : prospect.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}>
          {prospect.priority}
        </Badge>
      </div>
      <div className="md:col-span-1 text-sm font-semibold text-gray-900">{prospect.fit}/10</div>
      <div className="md:col-span-2 flex items-center justify-end gap-2">
        <Button size="sm" variant="outline" iconName="UserPlus">Intro</Button>
        <Button size="sm" variant="outline" iconName="Sparkles">Brief</Button>
      </div>
    </div>
  </div>
);

const InvestorTargetingEngine = () => {
  const prospects = [
    { id: 'p1', name: 'Ontario Teachers’ Pension Plan', type: 'Public Pension', aum: '$250B', region: 'Canada', priority: 'High', fit: 9 },
    { id: 'p2', name: 'Norway GPFG', type: 'Sovereign Wealth', aum: '$1.5T', region: 'Europe', priority: 'Medium', fit: 7 },
    { id: 'p3', name: 'GIC', type: 'Sovereign Wealth', aum: '$770B', region: 'APAC', priority: 'High', fit: 8 },
    { id: 'p4', name: 'Duke Endowment', type: 'Endowment', aum: '$13B', region: 'US', priority: 'Medium', fit: 7 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Investor Targeting</h2>
            <p className="text-gray-600 mt-1">AI-powered identification and prioritization</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" iconName="Download">Export Prospects</Button>
            <Button iconName="Plus">Add Prospect</Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input className="input" placeholder="Search by name or type" />
          <select className="input">
            <option>All Types</option>
            <option>Public Pension</option>
            <option>Endowment</option>
            <option>Sovereign Wealth</option>
            <option>Family Office</option>
          </select>
          <select className="input">
            <option>All Regions</option>
            <option>US</option>
            <option>Canada</option>
            <option>Europe</option>
            <option>APAC</option>
          </select>
          <select className="input">
            <option>All Priorities</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
        </div>
      </div>

      {/* Prospect List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs font-medium text-gray-500 uppercase">
            <div className="md:col-span-4">Prospect</div>
            <div className="md:col-span-3">Region</div>
            <div className="md:col-span-2">Priority</div>
            <div className="md:col-span-1">Fit</div>
            <div className="md:col-span-2 text-right">Actions</div>
          </div>
        </div>
        <div>
          {prospects.map(p => <Row key={p.id} prospect={p} />)}
        </div>
      </div>

      {/* Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-sm text-gray-600">Hook scoring to real data: strategy alignment, past co-invests, geographic exposure, and ESG alignment.</p>
      </div>
    </div>
  );
};

export default InvestorTargetingEngine;
