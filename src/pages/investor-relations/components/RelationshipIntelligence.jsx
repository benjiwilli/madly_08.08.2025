import React from 'react';
import { Brain, Users, Sparkles, Target, Link2, Lightbulb } from 'lucide-react';

const InsightCard = ({ icon: Icon, title, desc, action }) => (
  <div className="p-4 border border-border rounded-lg hover:border-primary transition-colors">
    <div className="flex items-start gap-3">
      <div className="p-2 rounded-lg bg-primary/10 text-primary">
        <Icon size={18} />
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-foreground">{title}</h4>
        <p className="text-sm text-muted-foreground mt-1">{desc}</p>
        {action && <button className="text-sm text-primary mt-2 hover:underline">{action}</button>}
      </div>
    </div>
  </div>
);

const RelationshipIntelligence = () => {
  const nextBestActions = [
    { icon: Target, title: 'Follow-up: CalPERS', desc: 'Last contact 50 days ago. Recommend quarterly check-in with performance highlights.', action: 'Schedule call' },
    { icon: Link2, title: 'Warm intro opportunity', desc: 'Yale Endowment CIO connected with 2 portfolio CEOs via shared board. Consider co-invest mention.', action: 'View mapping' },
    { icon: Lightbulb, title: 'Personalized content', desc: 'Send ESG deep-dive to Yale Endowment based on past engagement and preferences.', action: 'Create content' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Brain size={20} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Relationship Intelligence</h2>
            <p className="text-muted-foreground">AI-powered insights and recommended next actions</p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <p className="text-sm text-muted-foreground">Engagement Health</p>
          <p className="text-2xl font-bold text-foreground mt-1">A-</p>
          <p className="text-sm text-success">Improved last 30 days</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <p className="text-sm text-muted-foreground">Avg Response Time</p>
          <p className="text-2xl font-bold text-foreground mt-1">4.2 hrs</p>
          <p className="text-sm text-primary">Top quartile</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <p className="text-sm text-muted-foreground">Warm Intros Available</p>
          <p className="text-2xl font-bold text-foreground mt-1">5</p>
          <p className="text-sm text-primary">From executive network</p>
        </div>
      </div>

      {/* Next Best Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recommended Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {nextBestActions.map((a, i) => (
            <InsightCard key={i} icon={a.icon} title={a.title} desc={a.desc} action={a.action} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3">Recommendations generated from communication patterns, meeting history, and engagement analytics.</p>
      </div>
    </div>
  );
};

export default RelationshipIntelligence;
