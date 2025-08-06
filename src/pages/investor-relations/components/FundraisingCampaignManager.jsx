import React from 'react';
import { Target, Rocket, Users, Calendar, CheckCircle, Clock, DollarSign, BarChart3 } from 'lucide-react';
import Button from '../../../components/ui/Button';

const Pill = ({ children, color = 'bg-primary/10 text-blue-800' }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>{children}</span>
);

const Metric = ({ label, value, sub, icon: Icon, color, bg }) => (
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

const FundraisingCampaignManager = () => {
  const campaigns = [
    { id: 'fr1', name: 'Fund III Main Raise', stage: 'active', target: 500, committed: 485, closeDate: '2025-06-30', leads: 62, hitRate: 38 },
    { id: 'fr2', name: 'Co-Invest Vehicle A', stage: 'planning', target: 150, committed: 20, closeDate: '2025-10-15', leads: 18, hitRate: 0 },
  ];

  const stageColor = (s) =>
    s === 'active' ? 'bg-success/10 text-green-800' :
    s === 'planning' ? 'bg-warning/10 text-yellow-800' :
    'bg-muted text-foreground';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Fundraising Campaigns</h2>
            <p className="text-muted-foreground mt-1">Campaign planning, execution tracking, and KPI monitoring</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" iconName="Download">Export Pipeline</Button>
            <Button iconName="Plus">New Campaign</Button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Metric label="Target AUM" value="$650M" sub="All active campaigns" icon={Target} color="text-primary" bg="bg-primary/5" />
        <Metric label="Soft Circled" value="$505M" sub="77.7% of target" icon={DollarSign} color="text-success" bg="bg-success/5" />
        <Metric label="Avg Hit Rate" value="34%" sub="Last 90 days" icon={BarChart3} color="text-primary" bg="bg-purple-50" />
        <Metric label="Days to Close" value="54" sub="Weighted average" icon={Clock} color="text-warning" bg="bg-orange-50" />
      </div>

      {/* Campaigns List */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Active and Planned Campaigns</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {campaigns.map(c => (
            <div key={c.id} className="p-6 hover:bg-muted/50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <Rocket className="text-primary" size={20} />
                    <h4 className="text-lg font-medium text-foreground">{c.name}</h4>
                    <Pill color={stageColor(c.stage)}>{c.stage}</Pill>
                  </div>
                  <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div><span className="text-muted-foreground">Target:</span> <span className="font-medium">${c.target}M</span></div>
                    <div><span className="text-muted-foreground">Committed:</span> <span className="font-medium">${c.committed}M</span></div>
                    <div className="flex items-center gap-1"><Calendar size={14} className="text-gray-400" /> <span className="text-muted-foreground">Close:</span> <span className="font-medium">{c.closeDate}</span></div>
                    <div className="flex items-center gap-1"><Users size={14} className="text-gray-400" /> <span className="text-muted-foreground">Leads:</span> <span className="font-medium">{c.leads}</span></div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Progress</p>
                    <p className="text-lg font-semibold text-foreground">{Math.round((c.committed / c.target) * 100)}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Hit Rate</p>
                    <p className="text-lg font-semibold text-foreground">{c.hitRate}%</p>
                  </div>
                  <div className="col-span-2 mt-2">
                    <div className="h-2 bg-muted rounded">
                      <div className="h-2 bg-primary rounded" style={{ width: `${Math.min(100, (c.committed / c.target) * 100)}%` }} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Button size="sm" variant="outline" iconName="Target">Prioritize Leads</Button>
                <Button size="sm" variant="outline" iconName="Calendar">Plan Roadshow</Button>
                <Button size="sm" iconName="Send">Send Update</Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">Attach diligence packs, track LP-specific notes, and auto-generate data rooms in future integration.</p>
      </div>
    </div>
  );
};

export default FundraisingCampaignManager;
