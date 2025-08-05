import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BarChart3, PlusCircle, RefreshCcw } from 'lucide-react';

// Simple mock that would normally call valuation workbench APIs
const ValuationService = {
  async fetchLatest(dealId) {
    const key = `valuation_${dealId}`;
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    const generated = {
      enterprise_value: 150000000,
      equity_value: 120000000,
      ebitda_multiple: 12.5,
      target_irr: 25.0,
      revenue_cagr: 15.2,
      ebitda_margin: 18.5,
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(generated));
    return generated;
  },
  async refresh(dealId) {
    const bump = (n, pct) => Math.round(n * (1 + (Math.random() - 0.5) * pct));
    const latest = await this.fetchLatest(dealId);
    const updated = {
      ...latest,
      enterprise_value: bump(latest.enterprise_value, 0.06),
      equity_value: bump(latest.equity_value, 0.06),
      ebitda_multiple: Math.round((latest.ebitda_multiple + (Math.random() - 0.5)) * 10) / 10,
      target_irr: Math.round((latest.target_irr + (Math.random() - 0.5) * 2) * 10) / 10,
      revenue_cagr: Math.round((latest.revenue_cagr + (Math.random() - 0.5) * 2) * 10) / 10,
      ebitda_margin: Math.round((latest.ebitda_margin + (Math.random() - 0.5) * 1.5) * 10) / 10,
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(`valuation_${dealId}`, JSON.stringify(updated));
    return updated;
  }
};

export default function ValuationIntegration({
  dealId,
  onValuationSelect,
  onCreateNewValuation,
  readonly = false,
}) {
  const [valuation, setValuation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const data = await ValuationService.fetchLatest(dealId);
      if (mounted) {
        setValuation(data);
        setLoading(false);
        onValuationSelect && onValuationSelect({ results: data });
      }
    })();
    return () => { mounted = false; };
  }, [dealId]);

  const refresh = async () => {
    setLoading(true);
    const data = await ValuationService.refresh(dealId);
    setValuation(data);
    setLoading(false);
    onValuationSelect && onValuationSelect({ results: data });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Valuation Snapshot
            {valuation && (
              <Badge variant="outline" className="ml-2">Updated {new Date(valuation.updated_at).toLocaleString()}</Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={refresh} disabled={loading || readonly}>
              <RefreshCcw className="w-4 h-4 mr-1" />
              Refresh
            </Button>
            <Button onClick={onCreateNewValuation} disabled={readonly}>
              <PlusCircle className="w-4 h-4 mr-1" />
              Open Workbench
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center text-sm text-muted-foreground py-6">Loading valuation...</div>
        ) : valuation ? (
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <Stat label="EV" value={`$${Number(valuation.enterprise_value).toLocaleString()}`} />
            <Stat label="Equity" value={`$${Number(valuation.equity_value).toLocaleString()}`} />
            <Stat label="EBITDA x" value={`${valuation.ebitda_multiple}x`} />
            <Stat label="Target IRR" value={`${valuation.target_irr}%`} />
            <Stat label="Rev CAGR" value={`${valuation.revenue_cagr}%`} />
            <Stat label="EBITDA Margin" value={`${valuation.ebitda_margin}%`} />
          </div>
        ) : (
          <div className="text-center text-sm text-muted-foreground py-6">No valuation available.</div>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-md border border-border p-3 bg-card/60">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold text-foreground">{value}</div>
    </div>
  );
}
