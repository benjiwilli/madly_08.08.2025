import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { CompactTable } from '../../../components/ui';
import { Target, Trophy, Users, ArrowUpRight } from 'lucide-react';

export default function CompetitiveIntelligenceCenter({ sector }) {
  const competitors = [
    { name: 'AlphaCorp', share: 18.2, momentum: 'up', strengths: ['Distribution', 'Brand'], risks: ['Debt'] },
    { name: 'BetaDynamics', share: 12.5, momentum: 'flat', strengths: ['IP', 'R&D'], risks: ['Churn'] },
    { name: 'GammaHoldings', share: 9.7, momentum: 'down', strengths: ['Cost'], risks: ['Growth'] },
  ];

  return (
    <Card className="surface">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Target className="h-5 w-5 mr-2 text-destructive" />
          Competitive Intelligence - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <CompactTable
              ariaLabel="Competitive intelligence"
              caption="Competitors with share, momentum, strengths, and risks"
              columns={[
                { key: 'name', header: 'Company' },
                { key: 'share', header: 'Share', render: (v) => `${Number(v).toFixed(1)}%` },
                { key: 'momentum', header: 'Momentum', render: (v) => (
                  <span className={`inline-flex items-center px-2 py-0.5 rounded ${
                    v === 'up' ? 'bg-success/10 text-green-800' :
                    v === 'down' ? 'bg-destructive/10 text-red-800' :
                    'bg-muted text-foreground'
                  }`}>
                    <ArrowUpRight className={`h-3 w-3 mr-1 ${
                      v === 'up' ? 'rotate-0' : v === 'down' ? 'rotate-180' : 'rotate-45'
                    }`} />
                    {String(v).toUpperCase()}
                  </span>
                ) },
                { key: 'strengths', header: 'Strengths', render: (v) => v.join(', ') },
                { key: 'risks', header: 'Risks', render: (v) => v.join(', ') },
              ]}
              rows={competitors}
            />
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-destructive/5">
              <div className="flex items-center text-destructive font-medium">
                <Trophy className="h-4 w-4 mr-2" />
                Positioning Summary
              </div>
              <div className="mt-2 text-sm text-red-800">
                Fragmented market with top 3 holding ~40% share. Elevated competitive intensity in growth sub-segments.
              </div>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <div className="flex items-center text-foreground font-medium">
                <Users className="h-4 w-4 mr-2" />
                Strategic Notes
              </div>
              <ul className="mt-2 text-sm text-foreground list-disc ml-4 space-y-1">
                <li>Consolidators targeting niche tech-enabled providers</li>
                <li>Private equity roll-ups continuing in lower mid-market</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
