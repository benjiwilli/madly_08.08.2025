import React, { useState } from 'react';
import { Progress } from '../../../components/ui';
import { Sparkles, SlidersHorizontal, Users, Filter, CheckCircle, XCircle, ArrowRight, Search } from 'lucide-react';

const Pill = ({ children, color = 'blue' }) => (
  <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${color}-50 text-${color}-700`}>{children}</span>
);

const ScoreBar = ({ score }) => (
  <div className="w-full bg-gray-200 rounded-full h-2">
  <Progress value={Math.min(score, 100)} ariaLabel={`Match score ${Math.min(score,100)} percent`} />
  </div>
);

const AIVendorMatcher = () => {
  const [weights, setWeights] = useState({
    cost: 0.25,
    quality: 0.3,
    onTime: 0.2,
    responsiveness: 0.15,
    risk: 0.1
  });
  const [requirements, setRequirements] = useState({
    category: 'IT Services',
    budget: 750000,
    timeline: '3 months',
    region: 'North America',
    certifications: ['SOC 2 Type II', 'ISO 27001']
  });
  const [query, setQuery] = useState('');

  const candidates = [
    {
      id: 1,
      name: 'Tech Solutions Pro',
      category: 'IT Services',
      match: 94,
      reasons: ['Strong cloud expertise', 'Above benchmark quality', 'Meets SOC2, ISO27001'],
      metrics: { cost: 88, quality: 96, onTime: 94, responsiveness: 92, risk: 90 },
      estCost: 680000,
      region: 'North America',
      certifications: ['SOC 2 Type II', 'ISO 27001', 'AWS Partner']
    },
    {
      id: 2,
      name: 'CloudNext Partners',
      category: 'IT Services',
      match: 89,
      reasons: ['Excellent responsiveness', 'Competitive pricing'],
      metrics: { cost: 92, quality: 90, onTime: 88, responsiveness: 95, risk: 85 },
      estCost: 720000,
      region: 'North America',
      certifications: ['SOC 2 Type II']
    },
    {
      id: 3,
      name: 'DataSecure Global',
      category: 'IT Services',
      match: 82,
      reasons: ['Top-tier security practice', 'Slightly higher cost'],
      metrics: { cost: 78, quality: 93, onTime: 90, responsiveness: 88, risk: 92 },
      estCost: 820000,
      region: 'Global',
      certifications: ['SOC 2 Type II', 'ISO 27001', 'ISO 22301']
    }
  ];

  const filtered = candidates.filter(c => c.name.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase()));

  const WeightSlider = ({ id, label }) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span>{Math.round(weights[id] * 100)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(weights[id] * 100)}
        onChange={(e) => {
          const val = Number(e.target.value) / 100;
          setWeights((w) => ({ ...w, [id]: val }));
        }}
        className="w-full"
      />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <Sparkles className="h-5 w-5 text-primary mr-2" />
          AI Vendor Matcher
        </h3>
        <div className="flex items-center gap-2">
          <Pill color="green">Auto-reasoning enabled</Pill>
          <Pill color="blue">Live benchmarks</Pill>
        </div>
      </div>

      {/* Requirements and Weights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-foreground flex items-center">
              <Filter className="h-5 w-5 text-primary mr-2" />
              Requirements
            </h4>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search candidates..."
                className="pl-9 pr-3 py-2 text-sm border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Category</p>
              <p className="font-medium">{requirements.category}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Budget</p>
              <p className="font-medium">${(requirements.budget / 1000).toFixed(0)}K</p>
            </div>
            <div>
              <p className="text-muted-foreground">Timeline</p>
              <p className="font-medium">{requirements.timeline}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Region</p>
              <p className="font-medium">{requirements.region}</p>
            </div>
            <div className="col-span-2">
              <p className="text-muted-foreground">Required Certs</p>
              <div className="flex flex-wrap gap-1">
                {requirements.certifications.map((c) => (
                  <Pill key={c}>{c}</Pill>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-6">
            <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center">
              <SlidersHorizontal className="h-4 w-4 text-primary mr-2" />
              Matching Weights
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <WeightSlider id="cost" label="Cost Efficiency" />
              <WeightSlider id="quality" label="Quality" />
              <WeightSlider id="onTime" label="On-Time Delivery" />
              <WeightSlider id="responsiveness" label="Responsiveness" />
              <WeightSlider id="risk" label="Risk" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-border">
          <h4 className="font-semibold text-foreground mb-4 flex items-center">
            <Users className="h-5 w-5 text-primary mr-2" />
            Top Matches
          </h4>
          <div className="space-y-3">
            {filtered.map((c) => (
              <div key={c.id} className="p-3 rounded-lg border border-gray-100 hover:bg-muted/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.category} • {c.region}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">{c.match}% match</p>
                    <ScoreBar score={c.match} />
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {c.certifications.map((x) => <Pill key={x}>{x}</Pill>)}
                </div>
                <div className="mt-2 grid grid-cols-5 gap-2 text-[11px] text-muted-foreground">
                  <div>Cost: <span className="font-medium text-foreground">{c.metrics.cost}</span></div>
                  <div>Quality: <span className="font-medium text-foreground">{c.metrics.quality}</span></div>
                  <div>On-time: <span className="font-medium text-foreground">{c.metrics.onTime}</span></div>
                  <div>Resp: <span className="font-medium text-foreground">{c.metrics.responsiveness}</span></div>
                  <div>Risk: <span className="font-medium text-foreground">{c.metrics.risk}</span></div>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <p className="text-muted-foreground">Est. Cost: <span className="font-medium text-foreground">${(c.estCost / 1000).toFixed(0)}K</span></p>
                  <button className="text-primary hover:text-primary inline-flex items-center">
                    Shortlist <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </button>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  {c.reasons.slice(0, 2).map((r, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5 text-success" /> <span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-xs text-muted-foreground">No candidates match the current search.</div>
            )}
          </div>
        </div>
      </div>

      {/* Rationale */}
      <div className="bg-white p-6 rounded-lg border border-border">
        <h4 className="font-semibold text-foreground mb-2 flex items-center">
          <Sparkles className="h-5 w-5 text-primary mr-2" /> AI Rationale
        </h4>
        <p className="text-sm text-foreground">
          Recommendations leverage historical performance, benchmark pricing, certification compliance, and current workload fit.
          Weight sliders adjust the multi-factor scoring to align with strategic priorities.
        </p>
      </div>
    </div>
  );
};

export default AIVendorMatcher;
