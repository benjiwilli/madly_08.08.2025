import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { Badge } from '../ui/Badge';
import { Users, ThumbsUp, ThumbsDown, Clock, CheckCircle2, XCircle, MessageSquare, ShieldCheck } from 'lucide-react';

// Mock storage-backed workflow service
const storageKey = (memoId) => `ic_workflow_${memoId}`;

const WorkflowService = {
  async load(memoId) {
    const raw = localStorage.getItem(storageKey(memoId));
    return raw ? JSON.parse(raw) : null;
  },
  async save(memoId, wf) {
    localStorage.setItem(storageKey(memoId), JSON.stringify({ ...wf, updated_at: new Date().toISOString() }));
    return { success: true };
  },
  async initialize(memoId, seed) {
    const initial = seed || {
      memo_id: memoId,
      stage: 'ic_review',
      status: 'in_review',
      quorum: 2,
      approvers: [
        { id: 101, name: 'Partner A', role: 'partner', decision: null, comment: '', decided_at: null },
        { id: 102, name: 'Partner B', role: 'partner', decision: null, comment: '', decided_at: null },
        { id: 201, name: 'Legal', role: 'legal', decision: null, comment: '', decided_at: null },
      ],
      history: [{ at: new Date().toISOString(), action: 'initialized' }],
      esign_required: true,
      esign_status: 'pending',
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(storageKey(memoId), JSON.stringify(initial));
    return initial;
  }
};

function computeStatus(wf) {
  const approvals = wf.approvers.filter(a => a.decision === 'approve').length;
  const rejections = wf.approvers.filter(a => a.decision === 'reject').length;
  if (rejections > 0) return { stage: 'rejected', status: 'rejected' };
  if (approvals >= wf.quorum && (!wf.esign_required || wf.esign_status === 'completed')) {
    return { stage: 'approved', status: 'approved' };
  }
  return { stage: 'ic_review', status: 'in_review' };
}

export default function ApprovalWorkflow({
  memoId,
  dealData,
  approvalData,
  onApprovalUpdate,
  onWorkflowComplete,
  currentUser,
  readonly = false,
}) {
  const [wf, setWf] = useState(() => approvalData || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const existing = approvalData || await WorkflowService.load(memoId);
      const data = existing || await WorkflowService.initialize(memoId);
      if (mounted) {
        setWf(data);
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [memoId, approvalData]);

  const setDecision = async (approverId, decision, comment = '') => {
    if (readonly) return;
    const updated = {
      ...wf,
      approvers: wf.approvers.map(a => a.id === approverId ? {
        ...a, decision, comment, decided_at: new Date().toISOString()
      } : a),
      history: [...wf.history, { at: new Date().toISOString(), action: decision, by: approverId }],
    };
    const status = computeStatus(updated);
    const finalized = { ...updated, ...status };
    setWf(finalized);
    await WorkflowService.save(memoId, finalized);
    onApprovalUpdate && onApprovalUpdate(finalized);
    if (status.status === 'approved' || status.status === 'rejected') {
      onWorkflowComplete && onWorkflowComplete(finalized);
    }
  };

  const completeEsign = async () => {
    if (readonly) return;
    const updated = { ...wf, esign_status: 'completed', history: [...wf.history, { at: new Date().toISOString(), action: 'esign_completed' }] };
    const status = computeStatus(updated);
    const finalized = { ...updated, ...status };
    setWf(finalized);
    await WorkflowService.save(memoId, finalized);
    onApprovalUpdate && onApprovalUpdate(finalized);
    if (status.status === 'approved') onWorkflowComplete && onWorkflowComplete(finalized);
  };

  if (loading || !wf) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">Loading workflow...</CardContent>
      </Card>
    );
  }

  const approvals = wf.approvers.filter(a => a.decision === 'approve').length;
  const rejections = wf.approvers.filter(a => a.decision === 'reject').length;
  const pending = wf.approvers.filter(a => !a.decision).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Approval Workflow
            <Badge variant={wf.status === 'approved' ? 'default' : wf.status === 'rejected' ? 'destructive' : 'secondary'} className="ml-2">
              {wf.status?.replace('_',' ').toUpperCase()}
            </Badge>
            <Badge variant="outline" className="ml-2">
              Quorum: {wf.quorum}
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="outline">Approved: {approvals}</Badge>
            <Badge variant="outline">Rejected: {rejections}</Badge>
            <Badge variant="outline">Pending: {pending}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Deal snapshot */}
        {dealData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Info label="Deal" value={dealData.name} />
            <Info label="Company" value={dealData.company} />
            <Info label="Size" value={`$${Number(dealData.deal_size_usd || 0).toLocaleString()}`} />
            <Info label="Sector" value={dealData.sector} />
          </div>
        )}

        {/* Approver list */}
        <div className="rounded-lg border border-border">
          <div className="grid grid-cols-12 px-3 py-2 text-xs text-muted-foreground border-b">
            <div className="col-span-3">Approver</div>
            <div className="col-span-2">Role</div>
            <div className="col-span-2">Decision</div>
            <div className="col-span-5">Comment</div>
          </div>
          {wf.approvers.map(a => (
            <div key={a.id} className="grid grid-cols-12 items-center px-3 py-2 border-b last:border-b-0">
              <div className="col-span-3 text-sm">{a.name}</div>
              <div className="col-span-2 text-sm text-muted-foreground">{a.role}</div>
              <div className="col-span-2">
                <Badge variant={
                  a.decision === 'approve' ? 'default' :
                  a.decision === 'reject' ? 'destructive' : 'secondary'
                }>
                  {a.decision ? a.decision.toUpperCase() : 'PENDING'}
                </Badge>
              </div>
              <div className="col-span-5 text-sm">
                {a.comment || <span className="text-muted-foreground">—</span>}
              </div>
              {!readonly && currentUser && (
                <div className="col-span-12 mt-2 flex items-center gap-2">
                  <Input
                    placeholder={`Leave a comment as ${currentUser.full_name}`}
                    value={a.tempComment || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWf(prev => ({
                        ...prev,
                        approvers: prev.approvers.map(x => x.id === a.id ? { ...x, tempComment: val } : x),
                      }));
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={() => setDecision(a.id, 'approve', a.tempComment || '')}
                    disabled={!!a.decision || wf.status !== 'in_review'}
                  >
                    <ThumbsUp className="w-4 h-4 mr-1" /> Approve
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setDecision(a.id, 'reject', a.tempComment || '')}
                    disabled={!!a.decision || wf.status !== 'in_review'}
                  >
                    <ThumbsDown className="w-4 h-4 mr-1" /> Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* E-signature gate */}
        {wf.status !== 'rejected' && wf.status !== 'approved' && wf.esign_required && (
          <div className="rounded-md border border-border p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5" />
              <div>
                <div className="text-sm font-medium">Electronic Signature</div>
                <div className="text-xs text-muted-foreground">
                  All required IC members must sign. Status: {wf.esign_status.toUpperCase()}
                </div>
              </div>
            </div>
            <Button onClick={completeEsign} disabled={readonly || wf.esign_status === 'completed'}>
              Complete E-sign
            </Button>
          </div>
        )}

        {/* Final state */}
        {(wf.status === 'approved' || wf.status === 'rejected') && (
          <div className={`rounded-md border p-4 ${wf.status === 'approved' ? 'border-green-600/30 bg-green-50/50 dark:bg-green-950/20' : 'border-red-600/30 bg-red-50/50 dark:bg-red-950/20'}`}>
            <div className="flex items-center gap-3">
              {wf.status === 'approved' ? <CheckCircle2 className="w-5 h-5 text-success" /> : <XCircle className="w-5 h-5 text-destructive" />}
              <div className="text-sm">
                Decision: <span className="font-semibold">{wf.status.toUpperCase()}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-md border border-border p-3 bg-card/60">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold text-foreground">{value || '—'}</div>
    </div>
  );
}
