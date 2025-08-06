import React from 'react';
import { Clock, DollarSign, Calendar, Bell, CheckCircle, AlertTriangle, BarChart3 } from 'lucide-react';
import Button from '../../../components/ui/Button';

const Row = ({ item }) => {
  const statusColor =
    item.status === 'optimal' ? 'bg-success/10 text-green-800' :
    item.status === 'watch' ? 'bg-warning/10 text-yellow-800' :
    'bg-muted text-foreground';

  return (
    <div className="p-4 border-b border-border hover:bg-muted/50">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-3">
          <div className="font-medium text-foreground">{item.id}</div>
          <div className="text-xs text-muted-foreground">Window: {item.window}</div>
        </div>
        <div className="md:col-span-3">
          <div className="text-sm text-foreground">Amount</div>
          <div className="text-sm font-semibold text-foreground">${item.amount}M</div>
        </div>
        <div className="md:col-span-2">
          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor}`}>
            {item.status}
          </div>
        </div>
        <div className="md:col-span-2">
          <div className="text-xs text-muted-foreground mb-1">Liquidity Signal</div>
          <div className="h-2 bg-muted rounded">
            <div className={`h-2 rounded ${item.score > 70 ? 'bg-success/50' : item.score > 40 ? 'bg-warning/50' : 'bg-destructive/50'}`} style={{ width: `${item.score}%` }} />
          </div>
        </div>
        <div className="md:col-span-2 flex items-center justify-end gap-2">
          <Button size="sm" variant="outline" iconName="Bell">Notify</Button>
          <Button size="sm" iconName="Send">Initiate</Button>
        </div>
      </div>
    </div>
  );
};

const Metric = ({ icon: Icon, label, value, sub, color, bg }) => (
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

const CapitalCallOptimizer = () => {
  const schedule = [
    { id: 'CC-009', amount: 18.5, window: 'Feb 12–18, 2025', status: 'optimal', score: 82 },
    { id: 'CC-010', amount: 12.0, window: 'Apr 08–12, 2025', status: 'watch', score: 58 },
    { id: 'CC-011', amount: 10.0, window: 'Jun 15–20, 2025', status: 'plan', score: 44 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Capital Call Optimization</h2>
            <p className="text-muted-foreground mt-1">Strategic timing and communication guidance</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" iconName="Download">Export Plan</Button>
            <Button iconName="Sparkles">Optimize Now</Button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Metric icon={DollarSign} label="Next Call Amount" value="$18.5M" sub="CC-009" color="text-success" bg="bg-success/5" />
        <Metric icon={Calendar} label="Optimal Window" value="Feb 12–18" sub="LP availability weighted" color="text-primary" bg="bg-primary/5" />
        <Metric icon={CheckCircle} label="Expected Response" value="> 96%" sub="Based on historical" color="text-primary" bg="bg-purple-50" />
        <Metric icon={BarChart3} label="Liquidity Index" value="82/100" sub="Cash-in/cash-out signals" color="text-warning" bg="bg-orange-50" />
      </div>

      {/* Schedule */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Recommended Schedule</h3>
        </div>
        <div>
          {schedule.map(s => <Row key={s.id} item={s} />)}
        </div>
      </div>

      {/* Placeholder */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Optimization considers LP pay cycles, holidays, historical responsiveness, FX windows, and portfolio cash needs.
        </p>
      </div>
    </div>
  );
};

export default CapitalCallOptimizer;
