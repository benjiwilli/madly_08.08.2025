import React from 'react';
import { CompactTable } from '../../../components/ui';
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
      <div className="surface rounded-xl p-6">
        <h2 className="text-xl font-semibold text-foreground">Performance Attribution</h2>
        <p className="text-muted-foreground mt-1">Analyze investor performance and contribution metrics</p>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="surface rounded-xl p-6">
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

        <div className="surface rounded-xl p-6">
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

        <div className="surface rounded-xl p-6">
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

        <div className="surface rounded-xl p-6">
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
      <div className="surface rounded-xl">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">LP Performance Breakdown</h3>
        </div>
        <div className="p-6 pt-0">
          <CompactTable
            ariaLabel="Limited partners performance breakdown"
            caption="Investor commitments, funding, distributions, current NAV, and performance ratios"
            columns={[
              { key: 'investor', header: 'Investor', render: (_v, row) => (
                <div>
                  <div className="text-sm font-medium text-foreground">{row.name}</div>
                  <div className="text-sm text-muted-foreground">{row.type}</div>
                </div>
              ) },
              { key: 'commitment', header: 'Commitment', render: (v) => <span className="text-sm">{formatCurrency(v)}</span> },
              { key: 'funded', header: 'Funded', render: (v) => <span className="text-sm">{formatCurrency(v)}</span> },
              { key: 'distributed', header: 'Distributed', render: (v) => <span className="text-sm">{formatCurrency(v)}</span> },
              { key: 'nav', header: 'Current NAV', render: (v) => <span className="text-sm">{formatCurrency(v)}</span> },
              { key: 'irr', header: 'IRR', render: (v) => <span className="text-sm font-medium text-success">{formatPercentage(v)}</span> },
              { key: 'moic', header: 'MOIC', render: (v) => <span className="text-sm font-medium text-primary">{v.toFixed(2)}x</span> },
            ]}
            rows={investors}
          />
        </div>
      </div>

      {/* Performance Charts Placeholder */}
      <div className="surface rounded-xl p-8 text-center">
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
