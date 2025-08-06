import React from 'react';
import { Brain, BarChart3, Users, Target, LineChart, Sparkles } from 'lucide-react';

const Stat = ({ label, value, trend, positive = true }) => (
  <div className="p-4 bg-white rounded-lg border border-border">
    <p className="text-xs text-muted-foreground">{label}</p>
    <div className="mt-1 flex items-end justify-between">
      <p className="text-2xl font-semibold text-foreground">{value}</p>
      <span className={`text-xs ${positive ? 'text-success' : 'text-destructive'}`}>{trend}</span>
    </div>
  </div>
);

const ScorePill = ({ label, score }) => (
  <div className="px-3 py-1 rounded-full text-xs font-medium bg-primary/5 text-primary">
    {label}: {score}
  </div>
);

const RadarPlaceholder = () => (
  <div className="h-48 bg-muted/50 rounded-lg border border-dashed border-border flex items-center justify-center">
    <div className="text-center text-muted-foreground">
      <LineChart className="h-10 w-10 mx-auto mb-2 text-gray-400" />
      Radar chart placeholder (performance dimensions)
    </div>
  </div>
);

const AdvancedVendorIntelligence = () => {
  const kpis = [
    { label: 'Active Vendors', value: '156', trend: '+8 MoM', positive: true },
    { label: 'Avg Performance Score', value: '87.3', trend: '+2.3 pts', positive: true },
    { label: 'Risk Exposure', value: 'Low', trend: '-12% QoQ', positive: true },
    { label: 'Category Coverage', value: '12', trend: '+2 new', positive: true },
  ];

  const topVendors = [
    { name: 'Legal Partners LLC', category: 'Legal', score: 95, bench: 'Top 10%', risk: 'Low' },
    { name: 'Tech Solutions Pro', category: 'IT Services', score: 94, bench: 'Top 15%', risk: 'Low' },
    { name: 'Strategic Consulting Group', category: 'Consulting', score: 89, bench: 'Top 20%', risk: 'Medium' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <Brain className="h-5 w-5 text-primary mr-2" />
          Advanced Vendor Intelligence
        </h3>
        <div className="flex items-center gap-2 text-xs">
          <ScorePill label="Coverage" score="96%" />
          <ScorePill label="Data Freshness" score="92%" />
          <ScorePill label="Benchmark Depth" score="88%" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <Stat key={i} {...k} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-foreground flex items-center">
              <BarChart3 className="h-5 w-5 text-primary mr-2" />
              Performance Benchmarking
            </h4>
            <div className="text-xs text-muted-foreground">Updated: This week</div>
          </div>
          <RadarPlaceholder />
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <ScorePill label="On-Time" score="92" />
            <ScorePill label="Quality" score="91" />
            <ScorePill label="Responsiveness" score="86" />
            <ScorePill label="Cost Efficiency" score="92" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-border">
          <h4 className="font-semibold text-foreground mb-4 flex items-center">
            <Users className="h-5 w-5 text-primary mr-2" /> Top Vendors
          </h4>
          <div className="space-y-3">
            {topVendors.map((v) => (
              <div key={v.name} className="p-3 rounded-lg border border-gray-100 hover:bg-muted/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{v.name}</p>
                    <p className="text-xs text-muted-foreground">{v.category}</p>
                  </div>
                  <div className="text-right text-sm">
                    <div className="font-semibold">Score {v.score}</div>
                    <div className="text-xs text-muted-foreground">{v.bench} • Risk {v.risk}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-border">
        <h4 className="font-semibold text-foreground mb-2 flex items-center">
          <Target className="h-5 w-5 text-primary mr-2" /> Intelligence Highlights
        </h4>
        <ul className="list-disc pl-5 text-sm text-foreground space-y-1">
          <li>3 vendors moved from Medium to Low risk in the last quarter</li>
          <li>IT Services category outperforms market by 5-10% on cost benchmarks</li>
          <li>Opportunity: consolidate 2 subscale providers in Consulting for 90K annual savings</li>
        </ul>
      </div>
    </div>
  );
};

export default AdvancedVendorIntelligence;
