import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Badge } from '../ui/Badge';
import { BarChart3, Search, FileText, Users } from 'lucide-react';

// Mock data source for deals and memo status
const MOCK_DEALS = [
  { id: 'deal_1001', name: 'TechCorp Acquisition', company: 'TechCorp Inc.', deal_size_usd: 150000000, sector: 'technology', status: 'due_diligence' },
  { id: 'deal_1002', name: 'MediWell Roll-up', company: 'MediWell Group', deal_size_usd: 85000000, sector: 'healthcare', status: 'screening' },
  { id: 'deal_1003', name: 'GreenGrid Platform', company: 'GreenGrid Power', deal_size_usd: 210000000, sector: 'energy', status: 'pre_ic' },
];

function loadMemoStatus(dealId) {
  try {
    const raw = localStorage.getItem(`ic_memo_${dealId}`);
    const memo = raw ? JSON.parse(raw) : null;
    const wfRaw = localStorage.getItem(`ic_workflow_${memo?.id || ''}`);
    const wf = wfRaw ? JSON.parse(wfRaw) : null;
    return {
      stage: memo?.stage || 'screening',
      workflow: wf?.status || null,
      pct: memo?.sections ? Math.round((memo.sections.filter(s => (s.content || '').trim()).length / memo.sections.length) * 100) : 0,
    };
  } catch {
    return { stage: 'screening', workflow: null, pct: 0 };
  }
}

export default function ICDashboard({ onDealSelect, currentUser }) {
  const [query, setQuery] = useState('');
  const [deals, setDeals] = useState(MOCK_DEALS);

  useEffect(() => {
    // In a real app, fetch deals for current user/fund
    setDeals(MOCK_DEALS);
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return deals;
    return deals.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.company.toLowerCase().includes(q) ||
      (d.sector || '').toLowerCase().includes(q)
    );
  }, [deals, query]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              IC Dashboard
            </CardTitle>
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" />
              {currentUser?.full_name || 'User'}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search deals, company, sector..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(deal => {
          const stat = loadMemoStatus(deal.id);
          return (
            <Card key={deal.id} className="flex flex-col">
              <CardContent className="pt-6 flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-lg font-semibold">{deal.name}</div>
                    <div className="text-sm text-muted-foreground">{deal.company} • {deal.sector}</div>
                  </div>
                  <Badge variant="outline">${(deal.deal_size_usd / 1_000_000).toFixed(0)}M</Badge>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <Info label="Deal Status" value={deal.status?.replace('_',' ').toUpperCase()} />
                  <Info label="Memo Stage" value={stat.stage?.replace('_',' ').toUpperCase()} />
                  <Info label="Memo Complete" value={`${stat.pct || 0}%`} />
                </div>
              </CardContent>
              <div className="px-6 pb-6">
                <Button className="w-full" onClick={() => onDealSelect(deal)}>
                  <FileText className="w-4 h-4 mr-1" />
                  Open Investment Memo
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-md border border-border p-3 bg-card/60">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold text-foreground">{value || '—'}</div>
    </div>
  );
}
