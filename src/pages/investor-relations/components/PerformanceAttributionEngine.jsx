import React from 'react';
import { TrendingUp, BarChart3, PieChart, Activity } from 'lucide-react';

const Stat = ({ icon: Icon, label, value, sub, color, bg }) => (
  <div className="bg-white rounded-xl shadow-sm border border-border p-6">
    <div className="flex items-center gap-3">
      <div className={`p-3 rounded-lg ${bg}`}><Icon className={color} size={22} /></div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
      </div>
    </div>
  </div>
);

const Row = ({ item }) => (
  <tr className="hover:bg-muted/50">
    <td className="px-6 py-3 whitespace-nowrap">
      <div className="text-sm font-medium text-foreground">{item.factor}</div>
      <div className="text-xs text-muted-foreground">{item.description}</div>
    </td>
    <td className="px-6 py-3 whitespace-nowrap text-sm text-foreground">{item.contrib}%</td>
    <td className="px-6 py-3 whitespace-nowrap text-sm text-foreground">{item.alpha}%</td>
    <td className="px-6 py-3 whitespace-nowrap text-sm text-foreground">{item.beta.toFixed(2)}</td>
    <td className="px-6 py-3 whitespace-nowrap text-sm text-foreground">{item.r2.toFixed(2)}</td>
  </tr>
);

const PerformanceAttributionEngine = () => {
  const factors = [
    { factor: 'Sector Allocation', description: 'Overweight healthcare, underweight energy', contrib: 2.4, alpha: 1.1, beta: 0.85, r2: 0.62 },
    { factor: 'Operational Improvements', description: 'Margin expansion initiatives', contrib: 3.1, alpha: 2.0, beta: 0.40, r2: 0.48 },
    { factor: 'Multiple Expansion', description: 'Market multiple uplift', contrib: 1.6, alpha: 0.7, beta: 0.55, r2: 0.51 },
    { factor: 'Leverage', description: 'Debt optimization effects', contrib: 0.9, alpha: 0.2, beta: 1.20, r2: 0.33 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground">Performance Attribution Engine</h2>
        <p className="text-muted-foreground mt-1">Factor-based analysis across portfolio and LP segments</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Stat icon={TrendingUp} label="Weighted IRR" value="19.8%" sub="TTM, net of fees" color="text-success" bg="bg-success/5" />
        <Stat icon={BarChart3} label="Factor Alpha" value="+2.7%" sub="Attribution residual" color="text-primary" bg="bg-primary/5" />
        <Stat icon={Activity} label="Systematic Beta" value="0.78" sub="Vs. PE composite" color="text-primary" bg="bg-purple-50" />
        <Stat icon={PieChart} label="R² (Model Fit)" value="0.61" sub="5-factor model" color="text-warning" bg="bg-orange-50" />
      </div>

      {/* Factor Table */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Factor Attribution</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Factor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Contribution</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Alpha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Beta</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">R²</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {factors.map((f, i) => <Row key={i} item={f} />)}
            </tbody>
          </table>
        </div>
      </div>

      {/* Placeholder for charts */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
        <BarChart3 size={48} className="mx-auto text-gray-400 mb-2" />
        <p className="text-sm text-muted-foreground">Attach waterfall attribution, rolling IRR by factor, and LP segment heatmaps.</p>
      </div>
    </div>
  );
};

export default PerformanceAttributionEngine;
