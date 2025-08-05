import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { Badge } from '../ui/Badge';
import { FileText, Save, Send, ArrowRight, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

// Lightweight in-file mock service (can be swapped for real API)
const storageKey = (dealId) => `ic_memo_${dealId}`;

const MemoService = {
  async load(dealId) {
    const raw = localStorage.getItem(storageKey(dealId));
    return raw ? JSON.parse(raw) : null;
  },
  async save(dealId, memo) {
    localStorage.setItem(storageKey(dealId), JSON.stringify({ ...memo, updated_at: new Date().toISOString() }));
    return { success: true };
  },
  async submit(dealId, memo) {
    const payload = {
      ...memo,
      stage: 'ic_review',
      approval_workflow: {
        stage: 'ic_review',
        status: 'in_review',
        approvers: [
          { id: 101, name: 'Partner A', role: 'partner', decision: null, commented_at: null },
          { id: 102, name: 'Partner B', role: 'partner', decision: null, commented_at: null },
          { id: 201, name: 'Legal', role: 'legal', decision: null, commented_at: null },
        ],
        history: [
          ...(memo?.approval_workflow?.history || []),
          { at: new Date().toISOString(), action: 'submitted', by: memo?.author || 'unknown' },
        ],
      },
    };
    localStorage.setItem(storageKey(dealId), JSON.stringify(payload));
    return { success: true, data: payload };
  },
};

const defaultSections = () => ([
  { key: 'executive_summary', title: 'Executive Summary', content: '' },
  { key: 'market_overview', title: 'Market Overview', content: '' },
  { key: 'company_profile', title: 'Company Profile', content: '' },
  { key: 'financial_snapshot', title: 'Financial Snapshot', content: '' },
  { key: 'investment_thesis', title: 'Investment Thesis', content: '' },
  { key: 'risks_mitigations', title: 'Key Risks & Mitigations', content: '' },
  { key: 'valuation_terms', title: 'Valuation & Terms', content: '' },
  { key: 'deal_structure', title: 'Deal Structure', content: '' },
]);

const stageOptions = [
  { value: 'screening', label: 'Screening' },
  { value: 'pre_ic', label: 'Pre-IC' },
  { value: 'ic_review', label: 'IC Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export default function InvestmentMemoBuilder({
  dealId,
  existingMemo,
  stage = 'screening',
  onSave,
  onSubmit,
  onStageChange,
  valuationData,
  currentUser,
  readonly = false,
}) {
  const [memo, setMemo] = useState(() => existingMemo || {
    id: `${dealId}-memo`,
    deal_id: dealId,
    title: '',
    stage,
    author: currentUser?.full_name || 'Unknown',
    sections: defaultSections(),
    tags: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    approval_workflow: null,
  });
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load persisted memo if any
  useEffect(() => {
    let mounted = true;
    (async () => {
      const saved = await MemoService.load(dealId);
      if (mounted && saved) {
        setMemo(saved);
      }
    })();
    return () => { mounted = false; };
  }, [dealId]);

  // Sync incoming existingMemo
  useEffect(() => {
    if (existingMemo) setMemo(existingMemo);
  }, [existingMemo]);

  const updateSection = (key, content) => {
    setMemo((m) => ({
      ...m,
      sections: m.sections.map((s) => (s.key === key ? { ...s, content } : s)),
      updated_at: new Date().toISOString(),
    }));
  };

  const derivedBadges = useMemo(() => {
    const filled = memo.sections.filter(s => (s.content || '').trim().length > 0).length;
    const pct = Math.round((filled / memo.sections.length) * 100);
    return { filled, total: memo.sections.length, pct };
  }, [memo.sections]);

  const handleSave = async () => {
    setSaving(true);
    await MemoService.save(dealId, memo);
    setSaving(false);
    onSave && onSave(memo);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const res = await MemoService.submit(dealId, memo);
    setSubmitting(false);
    if (res?.success) {
      setMemo(res.data);
      onSubmit && onSubmit(res.data);
    }
  };

  const handleStageSelect = async (e) => {
    const next = e?.target?.value;
    setMemo(m => ({ ...m, stage: next, updated_at: new Date().toISOString() }));
    onStageChange && onStageChange(next, { ...memo, stage: next });
    await MemoService.save(dealId, { ...memo, stage: next });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Investment Memo
            <Badge variant="outline" className="ml-2">{memo.stage?.replace('_',' ').toUpperCase()}</Badge>
            <Badge variant={derivedBadges.pct === 100 ? 'default' : 'secondary'} className="ml-2">
              {derivedBadges.pct}% Complete
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select
              value={memo.stage}
              onChange={handleStageSelect}
              options={stageOptions}
              disabled={readonly}
            />
            <Button variant="outline" onClick={handleSave} disabled={readonly || saving}>
              <Save className="w-4 h-4 mr-1" />
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button onClick={handleSubmit} disabled={readonly || submitting || derivedBadges.pct < 50}>
              <Send className="w-4 h-4 mr-1" />
              {submitting ? 'Submitting...' : 'Submit for IC Review'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Top meta */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Memo Title</label>
            <Input
              value={memo.title}
              onChange={(e) => setMemo(m => ({ ...m, title: e.target.value }))}
              placeholder="TechCorp Acquisition - IC Memo"
              disabled={readonly}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Tags</label>
            <Input
              value={memo.tags.join(', ')}
              onChange={(e) => setMemo(m => ({ ...m, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) }))}
              placeholder="technology, buyout, platform"
              disabled={readonly}
            />
          </div>
        </div>

        {/* Valuation snapshot (read-only, from workbench) */}
        {valuationData && (
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <Stat label="EV" value={`$${Number(valuationData.enterprise_value || 0).toLocaleString()}`} />
            <Stat label="Equity" value={`$${Number(valuationData.equity_value || 0).toLocaleString()}`} />
            <Stat label="EBITDA x" value={`${valuationData.ebitda_multiple ?? '—'}x`} />
            <Stat label="Target IRR" value={`${valuationData.target_irr ?? '—'}%`} />
            <Stat label="Rev CAGR" value={`${valuationData.revenue_cagr ?? '—'}%`} />
            <Stat label="EBITDA Margin" value={`${valuationData.ebitda_margin ?? '—'}%`} />
          </div>
        )}

        {/* Sections */}
        <div className="space-y-5">
          {memo.sections.map(section => (
            <div key={section.key}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">{section.title}</h4>
                {(section.content || '').trim().length > 0 ? (
                  <Badge variant="default" className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Filled
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Pending
                  </Badge>
                )}
              </div>
              <textarea
                className="w-full min-h-[120px] rounded-md border border-border bg-background p-3 text-sm"
                value={section.content}
                onChange={(e) => updateSection(section.key, e.target.value)}
                placeholder={`Write the ${section.title.toLowerCase()}...`}
                disabled={readonly}
              />
            </div>
          ))}
        </div>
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
