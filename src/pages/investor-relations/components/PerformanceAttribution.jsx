import React from 'react';
import { 
  TrendingUp, 
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';

/**
 * Performance Attribution Component
 * Analyze and display LP performance attribution
 */

const PerformanceAttribution = ({ investors }) => {
  const formatCurrency = (amount) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    return `$${amount.toLocaleString()}`;
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground">Performance Attribution</h2>
        <p className="text-muted-foreground mt-1">Analyze investor performance and contribution metrics</p>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-success/5 rounded-lg">
              <TrendingUp className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Weighted Average IRR</p>
              <p className="text-2xl font-bold text-foreground">19.8%</p>
              <p className="text-sm text-success">Top quartile</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary/5 rounded-lg">
              <BarChart3 className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Average MOIC</p>
              <p className="text-2xl font-bold text-foreground">1.49x</p>
              <p className="text-sm text-primary">Strong performance</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-50 rounded-lg">
              <PieChart className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total DPI</p>
              <p className="text-2xl font-bold text-foreground">0.36x</p>
              <p className="text-sm text-primary">$180M distributed</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-orange-50 rounded-lg">
              <Activity className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">TVPI</p>
              <p className="text-2xl font-bold text-foreground">1.31x</p>
              <p className="text-sm text-warning">Realized + unrealized</p>
            </div>
          </div>
        </div>
      </div>

      {/* LP Performance Table */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">LP Performance Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Investor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Commitment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Funded
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Distributed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Current NAV
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  IRR
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  MOIC
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {investors.map((investor) => (
                <tr key={investor.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-foreground">{investor.name}</div>
                      <div className="text-sm text-muted-foreground">{investor.type}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {formatCurrency(investor.commitment)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {formatCurrency(investor.funded)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {formatCurrency(investor.distributed)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    {formatCurrency(investor.nav)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-success">
                      {formatPercentage(investor.irr)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-primary">
                      {investor.moic.toFixed(2)}x
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Charts Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
        <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">Performance Analytics</h3>
        <p className="text-muted-foreground mb-6">
          Advanced performance charting and attribution analysis coming soon.
        </p>
        <p className="text-muted-foreground text-sm">Features: Performance trending, peer benchmarking, sector attribution</p>
      </div>
    </div>
  );
};

export default PerformanceAttribution;
