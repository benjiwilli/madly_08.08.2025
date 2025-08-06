import React from 'react';
import { Activity, BarChart3, LineChart, Gauge, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const KPI = ({ label, value, delta, positive = true }) => (
  <div className="p-4 bg-white rounded-lg border border-border">
    <p className="text-xs text-muted-foreground">{label}</p>
    <div className="mt-1 flex items-end justify-between">
      <p className="text-2xl font-semibold text-foreground">{value}</p>
      <span className={`inline-flex items-center text-xs ${positive ? 'text-success' : 'text-destructive'}`}>
        {positive ? <ArrowUpRight className="h-3.5 w-3.5 mr-1" /> : <ArrowDownRight className="h-3.5 w-3.5 mr-1" />}
        {delta}
      </span>
    </div>
  </div>
);

const GaugePlaceholder = ({ label, value }) => (
  <div className="p-4 bg-white rounded-lg border border-border">
    <p className="text-sm font-medium text-foreground mb-2">{label}</p>
    <div className="h-32 bg-muted/50 rounded-lg border border-dashed border-border flex items-center justify-center">
      <div className="text-center text-muted-foreground">
        <Gauge className="h-10 w-10 mx-auto mb-1 text-gray-400" />
        Gauge {value}%
      </div>
    </div>
  </div>
);

const PerformanceAnalyticsEngine = () => {
  const summary = {
    overall: 87.3,
    onTime: 89.2,
    quality: 91.4,
    responsiveness: 85.8,
    costEfficiency: 92.1,
  };

  const drivers = [
    { label: 'Contract Adherence', score: 94 },
    { label: 'SLA Compliance', score: 91 },
    { label: 'Issue Resolution', score: 88 },
    { label: 'NPS (Internal Stakeholders)', score: 72 },
  ];

  const benchmarks = [
    { metric: 'On-Time Delivery', ours: 89.2, peer: 86.0 },
    { metric: 'Quality', ours: 91.4, peer: 89.1 },
    { metric: 'Responsiveness', ours: 85.8, peer: 84.0 },
    { metric: 'Cost Efficiency', ours: 92.1, peer: 90.2 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <Activity className="h-5 w-5 text-primary mr-2" />
          Performance Analytics Engine
        </h3>
        <span className="text-xs text-muted-foreground">Updated daily</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPI label="Overall Score" value={`${summary.overall}%`} delta="+2.3 pts" positive />
        <KPI label="On-Time Delivery" value={`${summary.onTime}%`} delta="+1.8%" positive />
        <KPI label="Quality" value={`${summary.quality}%`} delta="+0.9%" positive />
        <KPI label="Responsiveness" value={`${summary.responsiveness}%`} delta="-1.2%" positive={false} />
        <KPI label="Cost Efficiency" value={`${summary.costEfficiency}%`} delta="+1.1%" positive />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-foreground flex items-center">
              <LineChart className="h-5 w-5 text-primary mr-2" />
              Trend Analysis (12 months)
            </h4>
            <span className="text-xs text-muted-foreground">Chart placeholder</span>
          </div>
          <div className="h-56 bg-muted/50 rounded-lg border border-dashed border-border flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <BarChart3 className="h-10 w-10 mx-auto mb-1 text-gray-400" />
              Multi-metric trend chart placeholder
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 text-sm">
            {drivers.map((d) => (
              <div key={d.label} className="px-3 py-2 rounded-md bg-primary/5 text-primary">
                {d.label}: <span className="font-medium">{d.score}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <GaugePlaceholder label="SLA Compliance" value={94} />
          <GaugePlaceholder label="Escalation Rate" value={6} />
          <GaugePlaceholder label="Service Recovery" value={88} />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-border">
        <h4 className="font-semibold text-foreground mb-3">Peer Benchmarks</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          {benchmarks.map((b) => (
            <div key={b.metric} className="p-3 rounded-lg border border-gray-100">
              <p className="text-muted-foreground">{b.metric}</p>
              <div className="mt-1 flex items-center justify-between">
                <span className="font-medium text-foreground">Us: {b.ours}%</span>
                <span className="text-muted-foreground">Peers: {b.peer}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${Math.min((b.ours / Math.max(b.ours, b.peer)) * 100, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PerformanceAnalyticsEngine;
