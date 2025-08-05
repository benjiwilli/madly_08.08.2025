import React from 'react';
import { Clock, DollarSign, Calendar, Bell, CheckCircle, AlertTriangle, BarChart3 } from 'lucide-react';
import Button from '../../../components/ui/Button';

const Row = ({ item }) => {
  const statusColor =
    item.status === 'optimal' ? 'bg-green-100 text-green-800' :
    item.status === 'watch' ? 'bg-yellow-100 text-yellow-800' :
    'bg-gray-100 text-gray-800';

  return (
    <div className="p-4 border-b border-gray-200 hover:bg-gray-50">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-3">
          <div className="font-medium text-gray-900">{item.id}</div>
          <div className="text-xs text-gray-600">Window: {item.window}</div>
        </div>
        <div className="md:col-span-3">
          <div className="text-sm text-gray-700">Amount</div>
          <div className="text-sm font-semibold text-gray-900">${item.amount}M</div>
        </div>
        <div className="md:col-span-2">
          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor}`}>
            {item.status}
          </div>
        </div>
        <div className="md:col-span-2">
          <div className="text-xs text-gray-500 mb-1">Liquidity Signal</div>
          <div className="h-2 bg-gray-100 rounded">
            <div className={`h-2 rounded ${item.score > 70 ? 'bg-green-500' : item.score > 40 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${item.score}%` }} />
          </div>
        </div>
        <div className="md:col-span-2 flex items-center justify-end gap-2">
          <Button size="sm" variant="outline" iconName="Bell">Notify</Button>
          <Button size="sm" iconName="Send">Initiate</Button>
        </div>
      </div>
    </div>
  );
};

const Metric = ({ icon: Icon, label, value, sub, color, bg }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <div className="flex items-center gap-3">
      <div className={`p-3 rounded-lg ${bg}`}><Icon className={color} size={22} /></div>
      <div>
        <p className="text-sm text-gray-600">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {sub && <p className="text-sm text-gray-500">{sub}</p>}
      </div>
    </div>
  </div>
);

const CapitalCallOptimizer = () => {
  const schedule = [
    { id: 'CC-009', amount: 18.5, window: 'Feb 12–18, 2025', status: 'optimal', score: 82 },
    { id: 'CC-010', amount: 12.0, window: 'Apr 08–12, 2025', status: 'watch', score: 58 },
    { id: 'CC-011', amount: 10.0, window: 'Jun 15–20, 2025', status: 'plan', score: 44 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Capital Call Optimization</h2>
            <p className="text-gray-600 mt-1">Strategic timing and communication guidance</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" iconName="Download">Export Plan</Button>
            <Button iconName="Sparkles">Optimize Now</Button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Metric icon={DollarSign} label="Next Call Amount" value="$18.5M" sub="CC-009" color="text-green-600" bg="bg-green-50" />
        <Metric icon={Calendar} label="Optimal Window" value="Feb 12–18" sub="LP availability weighted" color="text-blue-600" bg="bg-blue-50" />
        <Metric icon={CheckCircle} label="Expected Response" value="> 96%" sub="Based on historical" color="text-purple-600" bg="bg-purple-50" />
        <Metric icon={BarChart3} label="Liquidity Index" value="82/100" sub="Cash-in/cash-out signals" color="text-orange-600" bg="bg-orange-50" />
      </div>

      {/* Schedule */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recommended Schedule</h3>
        </div>
        <div>
          {schedule.map(s => <Row key={s.id} item={s} />)}
        </div>
      </div>

      {/* Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-sm text-gray-600">
          Optimization considers LP pay cycles, holidays, historical responsiveness, FX windows, and portfolio cash needs.
        </p>
      </div>
    </div>
  );
};

export default CapitalCallOptimizer;
