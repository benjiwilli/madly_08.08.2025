import React from 'react';
import {
  DollarSign, Target, FileText, Scale, Calculator, ClipboardList, ShieldCheck, AlertTriangle, TrendingUp, LineChart, BarChart3, CheckCircle, ClipboardCheck
} from 'lucide-react';

/**
 * This file groups lightweight scaffold components to satisfy Prompt 10:
 * - CostOptimizationEngine
 * - BenchmarkPricingAnalyzer
 * - ROITrackingCenter
 * - ContractOptimizer
 * - QualityAssuranceHub
 * - ComplianceMonitor
 *
 * Each component follows the project's functional, mock-driven pattern with Tailwind styling.
 * You can later split these into their own files if deeper logic is added.
 */

const Section = ({ icon: Icon, title, subtitle, children, actionLabel }) => (
  <div className="bg-white p-6 rounded-lg border border-border">
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-lg font-semibold text-foreground flex items-center">
        <Icon className="h-5 w-5 text-primary mr-2" />
        {title}
      </h3>
      {actionLabel && <button className="text-primary hover:text-primary text-sm font-medium">{actionLabel}</button>}
    </div>
    {subtitle && <p className="text-sm text-muted-foreground mb-4">{subtitle}</p>}
    {children}
  </div>
);

const Stat = ({ label, value, positive = true }) => (
  <div className="p-4 bg-muted/50 rounded-lg border border-border">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className={`mt-1 text-xl font-semibold ${positive ? 'text-foreground' : 'text-foreground'}`}>{value}</p>
  </div>
);

/* CostOptimizationEngine */
export const CostOptimizationEngine = () => {
  const savings = [
    { area: 'IT Services', lever: 'Vendor consolidation', potential: 120000, effort: 'Medium', timeline: '3-6 mo' },
    { area: 'Legal Services', lever: 'Rate renegotiation', potential: 85000, effort: 'Low', timeline: '1-2 mo' },
    { area: 'Consulting', lever: 'Volume discounts', potential: 95000, effort: 'Low', timeline: '1 mo' },
  ];
  return (
    <Section
      icon={DollarSign}
      title="Cost Optimization Engine"
      subtitle="Identify actionable levers to reduce vendor costs without sacrificing quality."
      actionLabel="Export Recommendations"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <Stat label="YTD Savings Realized" value="$680K" />
        <Stat label="Opportunities Pipeline" value="$300K" />
        <Stat label="Avg Rate Reduction" value="6.2%" />
        <Stat label="Cycle Time to Savings" value="61 days" />
      </div>
      <div className="space-y-3">
        {savings.map((s, i) => (
          <div key={i} className="p-4 rounded-lg border border-border flex items-start justify-between">
            <div>
              <p className="font-medium text-foreground">{s.area}</p>
              <p className="text-sm text-muted-foreground">{s.lever}</p>
              <div className="mt-2 text-xs text-muted-foreground flex gap-3">
                <span>Effort: <span className="font-medium text-foreground">{s.effort}</span></span>
                <span>Timeline: <span className="font-medium text-foreground">{s.timeline}</span></span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-success">${(s.potential / 1000).toFixed(0)}K</p>
              <button className="mt-2 text-primary hover:text-primary text-sm font-medium">Create Playbook</button>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
};

/* BenchmarkPricingAnalyzer */
export const BenchmarkPricingAnalyzer = () => {
  const data = [
    { category: 'Legal Services', ourAvg: 266667, market: 285000, percentile: 75 },
    { category: 'IT Services', ourAvg: 155556, market: 165000, percentile: 80 },
    { category: 'Consulting', ourAvg: 226667, market: 240000, percentile: 70 },
  ];
  return (
    <Section
      icon={Target}
      title="Benchmark Pricing Analyzer"
      subtitle="Compare provider pricing to market to inform negotiation strategy."
      actionLabel="Update Benchmarks"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.map((row) => (
          <div key={row.category} className="p-4 rounded-lg border border-border">
            <p className="font-medium text-foreground">{row.category}</p>
            <div className="mt-2 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-muted-foreground">Our Avg</span><span className="font-medium">${(row.ourAvg/1000).toFixed(0)}K</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Market Avg</span><span className="font-medium">${(row.market/1000).toFixed(0)}K</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Percentile</span>
                <span className={`px-2 py-0.5 rounded-full text-xs ${row.percentile >= 80 ? 'bg-success/10 text-green-800' : row.percentile >= 60 ? 'bg-warning/10 text-yellow-800' : 'bg-destructive/10 text-red-800'}`}>
                  {row.percentile}th
                </span>
              </div>
            </div>
            <div className="mt-3 h-2 w-full bg-gray-200 rounded-full">
              <div className="h-2 bg-blue-600 rounded-full" style={{ width: `${(row.ourAvg/row.market)*100}%` }} />
            </div>
            <button className="mt-3 text-primary hover:text-primary text-sm font-medium">Open Negotiation Pack</button>
          </div>
        ))}
      </div>
    </Section>
  );
};

/* ROITrackingCenter */
export const ROITrackingCenter = () => {
  const items = [
    { name: 'Tech Solutions Pro', spend: 650000, benefit: 980000, roi: 50.8 },
    { name: 'Legal Partners LLC', spend: 850000, benefit: 1320000, roi: 55.3 },
    { name: 'Strategic Consulting Group', spend: 1200000, benefit: 1600000, roi: 33.3 },
  ];
  const totalSpend = items.reduce((a, b) => a + b.spend, 0);
  const totalBenefit = items.reduce((a, b) => a + b.benefit, 0);
  const totalROI = ((totalBenefit - totalSpend) / totalSpend) * 100;

  return (
    <Section
      icon={BarChart3}
      title="ROI Tracking Center"
      subtitle="Measure realized value vs. spend by provider and category."
      actionLabel="Export ROI Report"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <Stat label="Total Spend (YTD)" value={`$${(totalSpend/1_000_000).toFixed(1)}M`} />
        <Stat label="Total Benefit (YTD)" value={`$${(totalBenefit/1_000_000).toFixed(1)}M`} />
        <Stat label="Portfolio ROI" value={`${totalROI.toFixed(1)}%`} />
      </div>
      <div className="space-y-3">
        {items.map((x) => (
          <div key={x.name} className="p-4 rounded-lg border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{x.name}</p>
                <p className="text-xs text-muted-foreground">ROI: {x.roi}%</p>
              </div>
              <div className="text-right text-sm">
                <div>Spend: <span className="font-medium text-foreground">${(x.spend/1000).toFixed(0)}K</span></div>
                <div>Benefit: <span className="font-medium text-foreground">${(x.benefit/1000).toFixed(0)}K</span></div>
              </div>
            </div>
            <div className="mt-2 h-2 w-full bg-gray-200 rounded-full">
              <div className="h-2 bg-green-600 rounded-full" style={{ width: `${Math.min(100, (x.benefit/x.spend)*50)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
};

/* ContractOptimizer */
export const ContractOptimizer = () => {
  const items = [
    { vendor: 'Legal Partners LLC', action: 'Renewal', dueIn: '28 days', rec: 'Add performance credits; reduce base by 4%', impact: 'Medium' },
    { vendor: 'Tech Solutions Pro', action: 'Reprice', dueIn: '45 days', rec: 'Add volume tier; cap CPI at 2%', impact: 'High' },
    { vendor: 'Facilities Management Inc', action: 'RFP', dueIn: '60 days', rec: 'Rebid scope with SLA tightening', impact: 'High' },
  ];
  return (
    <Section
      icon={FileText}
      title="Contract Optimizer"
      subtitle="Actionable renewals, repricing, and RFP recommendations."
      actionLabel="Open Playbooks"
    >
      <div className="space-y-3">
        {items.map((c, i) => (
          <div key={i} className="p-4 rounded-lg border border-border flex items-start justify-between">
            <div>
              <p className="font-medium text-foreground">{c.vendor}</p>
              <p className="text-sm text-muted-foreground">{c.action} • Due in {c.dueIn}</p>
              <p className="text-sm text-foreground mt-2">{c.rec}</p>
            </div>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.impact === 'High' ? 'bg-destructive/10 text-red-800' : 'bg-warning/10 text-yellow-800'}`}>
              {c.impact} Impact
            </span>
          </div>
        ))}
      </div>
    </Section>
  );
};

/* QualityAssuranceHub */
export const QualityAssuranceHub = () => {
  const programs = [
    { name: 'Quarterly QA Reviews', status: 'Active', coverage: '82%' },
    { name: 'Root Cause Analysis (RCA)', status: 'Active', coverage: '68%' },
    { name: 'Continuous Improvement (Kaizen)', status: 'Planned', coverage: '40%' },
  ];
  const defects = [
    { area: 'IT Services', defectRate: 2.1, trend: 'down' },
    { area: 'Facilities', defectRate: 3.8, trend: 'up' },
    { area: 'Consulting', defectRate: 1.5, trend: 'down' },
  ];
  return (
    <Section
      icon={ClipboardCheck}
      title="Quality Assurance Hub"
      subtitle="Systematic quality assessment and improvement programs."
      actionLabel="View QA Calendar"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {programs.map((p) => (
          <div key={p.name} className="p-4 rounded-lg border border-border">
            <p className="font-medium text-foreground">{p.name}</p>
            <p className="text-sm text-muted-foreground">Status: {p.status}</p>
            <p className="text-sm text-muted-foreground">Coverage: {p.coverage}</p>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {defects.map((d) => (
          <div key={d.area} className="p-4 rounded-lg border border-border flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">{d.area}</p>
              <p className="text-sm text-muted-foreground">Defect Rate: {d.defectRate}%</p>
            </div>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${d.trend === 'down' ? 'bg-success/10 text-green-800' : 'bg-destructive/10 text-red-800'}`}>
              {d.trend === 'down' ? 'Improving' : 'Worsening'}
            </span>
          </div>
        ))}
      </div>
    </Section>
  );
};

/* ComplianceMonitor */
export const ComplianceMonitor = () => {
  const items = [
    { name: 'SOC 2 Type II', status: 'Valid', expires: '2026-01-15' },
    { name: 'ISO 27001', status: 'Valid', expires: '2025-10-02' },
    { name: 'Privacy DPA', status: 'Pending', expires: '—' },
    { name: 'Insurance COI', status: 'Expiring', expires: '2025-09-15' },
  ];
  const statusColor = (s) => s === 'Valid' ? 'bg-success/10 text-green-800' : s === 'Pending' ? 'bg-warning/10 text-yellow-800' : 'bg-destructive/10 text-red-800';

  return (
    <Section
      icon={ShieldCheck}
      title="Compliance Monitor"
      subtitle="Vendor compliance tracking and audit readiness."
      actionLabel="Download Audit Pack"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <Stat label="Vendors Fully Compliant" value="86%" />
        <Stat label="Open Compliance Tasks" value="14" />
        <Stat label="Upcoming Expirations (60d)" value="4" />
        <Stat label="Last Audit Findings" value="3 open" />
      </div>
      <div className="space-y-3">
        {items.map((x) => (
          <div key={x.name} className="p-4 rounded-lg border border-border flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">{x.name}</p>
              <p className="text-sm text-muted-foreground">Expires: {x.expires}</p>
            </div>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(x.status)}`}>{x.status}</span>
          </div>
        ))}
      </div>
    </Section>
  );
};

export default function PlaceholderExportNote() {
  return null;
}
