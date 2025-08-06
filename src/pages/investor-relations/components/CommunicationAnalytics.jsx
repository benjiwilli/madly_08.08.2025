import React from 'react';
import { Mail, MessageSquare, ThumbsUp, TrendingUp, Activity, Users } from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="bg-white rounded-xl shadow-sm border border-border p-6">
    <div className="flex items-center gap-3">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="text-current" size={22} />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
      </div>
    </div>
  </div>
);

const CommunicationAnalytics = () => {
  const campaigns = [
    { id: 'c1', subject: 'Q4 2024 Portfolio Update', date: '2025-01-15', recipients: 24, open: 95, click: 62, replies: 8 },
    { id: 'c2', subject: 'Delta Corp Investment Announcement', date: '2024-12-15', recipients: 24, open: 100, click: 74, replies: 12 },
    { id: 'c3', subject: 'Annual LP Meeting Save-the-Date', date: '2024-11-10', recipients: 24, open: 92, click: 58, replies: 5 },
  ];

  const sentiment = [
    { label: 'Positive', value: 74, color: 'text-success' },
    { label: 'Neutral', value: 22, color: 'text-muted-foreground' },
    { label: 'Negative', value: 4, color: 'text-destructive' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground">Communication Analytics</h2>
        <p className="text-muted-foreground mt-1">Engagement tracking, sentiment, and performance</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Mail} label="Avg Open Rate" value="95.3%" sub="+2.1% vs last quarter" color="bg-primary/5 text-primary" />
        <StatCard icon={MessageSquare} label="Avg Click Rate" value="64.7%" sub="+1.4% vs last quarter" color="bg-purple-50 text-primary" />
        <StatCard icon={ThumbsUp} label="Positive Sentiment" value="74%" sub="NLP-based" color="bg-success/5 text-success" />
        <StatCard icon={Users} label="Active Recipients" value="24" sub="100% coverage" color="bg-orange-50 text-warning" />
      </div>

      {/* Recent Campaigns */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Recent Campaigns</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {campaigns.map(c => (
            <div key={c.id} className="p-6 hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <Mail className="text-primary" size={20} />
                    <div>
                      <h4 className="text-lg font-medium text-foreground">{c.subject}</h4>
                      <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span>Date: {c.date}</span>
                        <span>Recipients: {c.recipients}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Open</p>
                    <p className="text-lg font-semibold text-foreground">{c.open}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Click</p>
                    <p className="text-lg font-semibold text-foreground">{c.click}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Replies</p>
                    <p className="text-lg font-semibold text-foreground">{c.replies}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sentiment */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Sentiment Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sentiment.map(s => (
            <div key={s.label} className="p-4 border border-border rounded-lg">
              <div className="flex items-baseline justify-between">
                <span className={`text-sm font-medium ${s.color}`}>{s.label}</span>
                <span className="text-2xl font-bold text-foreground">{s.value}%</span>
              </div>
              <div className="mt-3 h-2 w-full bg-muted rounded">
                <div className={`h-2 rounded ${s.color.replace('text-', 'bg-')}`} style={{ width: `${s.value}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3">Sentiment derived via rule-based NLP placeholder. Hook to AI provider in integration.</p>
      </div>

      {/* Engagement Trends (placeholder) */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-8 text-center">
        <TrendingUp size={48} className="mx-auto text-gray-400 mb-2" />
        <p className="text-sm text-muted-foreground">Engagement trend chart placeholder. Connect to analytics service or internal events.</p>
      </div>
    </div>
  );
};

export default CommunicationAnalytics;
