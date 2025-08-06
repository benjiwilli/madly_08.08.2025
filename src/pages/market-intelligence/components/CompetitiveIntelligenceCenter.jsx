import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Target, Trophy, Users, ArrowUpRight } from 'lucide-react';

export default function CompetitiveIntelligenceCenter({ sector }) {
  const competitors = [
    { name: 'AlphaCorp', share: 18.2, momentum: 'up', strengths: ['Distribution', 'Brand'], risks: ['Debt'] },
    { name: 'BetaDynamics', share: 12.5, momentum: 'flat', strengths: ['IP', 'R&D'], risks: ['Churn'] },
    { name: 'GammaHoldings', share: 9.7, momentum: 'down', strengths: ['Cost'], risks: ['Growth'] },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Target className="h-5 w-5 mr-2 text-destructive" />
          Competitive Intelligence - {sector}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <div className="overflow-x-auto border rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Company</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Share</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Momentum</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Strengths</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Risks</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {competitors.map(c => (
                    <tr key={c.name} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">{c.name}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{c.share.toFixed(1)}%</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded ${
                          c.momentum === 'up' ? 'bg-success/10 text-green-800' :
                          c.momentum === 'down' ? 'bg-destructive/10 text-red-800' :
                          'bg-muted text-foreground'
                        }`}>
                          <ArrowUpRight className={`h-3 w-3 mr-1 ${
                            c.momentum === 'up' ? 'rotate-0' :
                            c.momentum === 'down' ? 'rotate-180' : 'rotate-45'
                          }`} />
                          {c.momentum.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{c.strengths.join(', ')}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{c.risks.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
