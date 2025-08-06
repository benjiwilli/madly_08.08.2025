import React from 'react';
import { LineChart, BarChart3, PieChart, TrendingUp } from 'lucide-react';

const Card = ({ title, icon: Icon, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-border p-6">
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 rounded-lg bg-primary/10 text-primary">
        <Icon size={18} />
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
    </div>
    {children}
  </div>
);

const BenchmarkComparisonCenter = () => {
  const benchmarks = [
    { label: 'Top Quartile PE', irr: 20.5, tvpi: 1.8, dpi: 0.6 },
    { label: 'Median PE', irr: 13.2, tvpi: 1.5, dpi: 0.5 },
    { label: 'Public Markets', irr: 9.1, tvpi: 1.3, dpi: 0.55 },
  ];

  const our = { irr: 19.8, tvpi: 1.31, dpi: 0.36 };

  const compare = (ours, peer) => Math.round((ours - peer) * 10) / 10;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground">Benchmark Comparisons</h2>
        <p className="text-muted-foreground mt-1">Peer and market benchmark analysis</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="IRR vs Benchmarks" icon={TrendingUp}>
          <div className="space-y-3">
            {benchmarks.map((b) => (
              <div key={b.label} className="flex items-center justify-between">
                <div className="text-sm text-foreground">{b.label}</div>
                <div className="text-sm">
                  <span className="font-semibold text-foreground">{b.irr}%</span>
                  <span className={`ml-2 text-xs ${compare(our.irr, b.irr) >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {compare(our.irr, b.irr) >= 0 ? '+' : ''}{compare(our.irr, b.irr)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="TVPI vs Benchmarks" icon={BarChart3}>
          <div className="space-y-3">
            {benchmarks.map((b) => (
              <div key={b.label} className="flex items-center justify-between">
                <div className="text-sm text-foreground">{b.label}</div>
                <div className="text-sm">
                  <span className="font-semibold text-foreground">{b.tvpi}x</span>
                  <span className={`ml-2 text-xs ${compare(our.tvpi, b.tvpi) >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {compare(our.tvpi, b.tvpi) >= 0 ? '+' : ''}{compare(our.tvpi, b.tvpi)}x
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="DPI vs Benchmarks" icon={PieChart}>
          <div className="space-y-3">
            {benchmarks.map((b) => (
              <div key={b.label} className="flex items-center justify-between">
                <div className="text-sm text-foreground">{b.label}</div>
                <div className="text-sm">
                  <span className="font-semibold text-foreground">{b.dpi}x</span>
                  <span className={`ml-2 text-xs ${compare(our.dpi, b.dpi) >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {compare(our.dpi, b.dpi) >= 0 ? '+' : ''}{compare(our.dpi, b.dpi)}x
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
        <LineChart size={48} className="mx-auto text-gray-400 mb-2" />
        <p className="text-sm text-muted-foreground">Benchmark time-series chart placeholder. Connect to data service for rolling-window comparisons.</p>
      </div>
    </div>
  );
};

export default BenchmarkComparisonCenter;
