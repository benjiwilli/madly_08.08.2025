import React from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle2, Activity, FileWarning, TrendingUp, TrendingDown } from 'lucide-react';

const RiskPill = ({ label, level }) => {
  const map = {
    Low: 'bg-success/10 text-green-800',
    Medium: 'bg-warning/10 text-yellow-800',
    High: 'bg-destructive/10 text-red-800',
  };
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${map[level] || 'bg-muted text-foreground'}`}>{label}: {level}</span>;
};

const Gauge = ({ label, score }) => (
  <div className="p-4 bg-white rounded-lg border border-border">
    <p className="text-sm font-medium text-foreground mb-2">{label}</p>
    <div className="h-28 bg-muted/50 rounded-lg border border-dashed border-border flex items-center justify-center">
      <div className="text-center text-muted-foreground">
        <Activity className="h-8 w-8 mx-auto mb-1 text-gray-400" />
        Score {score}
      </div>
    </div>
  </div>
);

const RiskRow = ({ item }) => (
  <div className="p-3 rounded-lg border border-gray-100 hover:bg-muted/50">
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium text-foreground">{item.name}</p>
        <p className="text-xs text-muted-foreground">{item.category}</p>
      </div>
      <RiskPill label="Risk" level={item.level} />
    </div>
    <div className="mt-2 text-xs text-muted-foreground flex flex-wrap gap-2">
      {item.flags.map((f, i) => (
        <span key={i} className="px-2 py-0.5 rounded-md bg-muted">{f}</span>
      ))}
    </div>
    <div className="mt-2 text-xs flex items-center justify-between">
      <span className="text-muted-foreground">Mitigation: <span className="text-foreground">{item.mitigation}</span></span>
      <span className={`inline-flex items-center ${item.trend === 'up' ? 'text-destructive' : 'text-success'}`}>
        {item.trend === 'up' ? <TrendingUp className="h-3.5 w-3.5 mr-1" /> : <TrendingDown className="h-3.5 w-3.5 mr-1" />}
        {item.trend === 'up' ? 'Worsening' : 'Improving'}
      </span>
    </div>
  </div>
);

const VendorRiskAssessment = () => {
  const summary = [
    { label: 'Overall Vendor Risk', score: 22 },
    { label: 'Compliance Risk', score: 18 },
    { label: 'Concentration Risk', score: 35 },
  ];

  const watchlist = [
    { name: 'Facilities Management Inc', category: 'Facilities', level: 'High', flags: ['SLA breaches', 'Aging contract'], mitigation: 'Renegotiate SLA & add penalties', trend: 'up' },
    { name: 'Basic IT Support', category: 'IT Services', level: 'Medium', flags: ['Slow response'], mitigation: 'Escalation playbook & KPI reset', trend: 'down' },
    { name: 'Regional Legal Co.', category: 'Legal', level: 'Medium', flags: ['Staff turnover'], mitigation: 'Add backup provider', trend: 'down' },
  ];

  const compliance = [
    { title: 'Certifications Expiring (60 days)', count: 4 },
    { title: 'Pending Documents', count: 7 },
    { title: 'Open Audit Findings', count: 3 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <ShieldAlert className="h-5 w-5 text-primary mr-2" />
          Vendor Risk Assessment
        </h3>
        <div className="text-xs flex items-center gap-2">
          <RiskPill label="Portfolio Risk" level="Low" />
          <RiskPill label="Trend" level="Improving" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {summary.map((s) => <Gauge key={s.label} label={s.label} score={s.score} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-foreground flex items-center">
              <AlertTriangle className="h-5 w-5 text-warning mr-2" />
              Risk Watchlist
            </h4>
            <button className="text-primary hover:text-primary text-sm font-medium">View All</button>
          </div>
          <div className="space-y-3">
            {watchlist.map((w) => <RiskRow key={w.name} item={w} />)}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-border">
          <h4 className="font-semibold text-foreground mb-4 flex items-center">
            <FileWarning className="h-5 w-5 text-primary mr-2" /> Compliance Overview
          </h4>
          <div className="space-y-3">
            {compliance.map((c) => (
              <div key={c.title} className="p-3 rounded-lg border border-gray-100 flex items-center justify-between">
                <div className="text-sm text-foreground">{c.title}</div>
                <div className="px-2 py-1 rounded-full text-xs bg-muted font-medium">{c.count}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-xs text-muted-foreground">
            SLA breaches down 18% QoQ after remediation playbooks were introduced.
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-border">
        <h4 className="font-semibold text-foreground mb-2">Mitigation Roadmap</h4>
        <ul className="list-disc pl-5 text-sm text-foreground space-y-1">
          <li>Implement dual-sourcing for high-impact IT services</li>
          <li>Standardize SLA templates with penalty clauses and credits</li>
          <li>Quarterly risk reviews and certification audits</li>
        </ul>
      </div>
    </div>
  );
};

export default VendorRiskAssessment;
