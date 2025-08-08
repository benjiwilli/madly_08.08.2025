import React from 'react';
import { Eye, PlayCircle, Download, MoreHorizontal, FileText } from 'lucide-react';
import { CompactTable, Progress } from '../../../components/ui';

export default function AssessmentTable({ assessments = [], onView, onRun, onGenerateReport }) {
  const columns = [
    { key: 'company', header: 'Company', render: (_, a) => (
      <div>
        <div className="text-sm font-medium text-foreground">{a.company_name}</div>
        <div className="text-xs text-muted-foreground">ID: {a.id}</div>
      </div>
    )},
    { key: 'exit_type', header: 'Exit Type', render: (val) => (
      <span className="text-sm">{val?.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
    )},
    { key: 'current_stage', header: 'Stage', render: (val) => (
      <span className="text-sm">{val?.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
    )},
    { key: 'overall_score', header: 'Readiness', render: (val) => (
      <div className="min-w-[140px]">
        <div className="text-xs mb-1">{val || 0}%</div>
        <Progress
          value={val || 0}
          color={val >= 80 ? 'success' : val >= 60 ? 'primary' : val >= 40 ? 'warning' : 'destructive'}
          ariaLabel="Readiness score"
        />
      </div>
    )},
    { key: 'critical_gaps', header: 'Critical Gaps', render: (val) => (
      <span className="text-sm">{val?.length ?? 0}</span>
    )},
    { key: 'target_exit_date', header: 'Target Exit', render: (val) => (
      <span className="text-sm">{val ? new Date(val).toLocaleDateString() : '—'}</span>
    )},
    { key: 'actions', header: '', render: (_, a) => {
      const orig = a._original || a;
      return (
      <div className="flex items-center gap-2 justify-end">
        <button onClick={() => onView?.(orig)} className="inline-flex items-center px-2 py-1 text-primary">
          <Eye className="w-4 h-4 mr-1" /> View
        </button>
        <button onClick={() => onRun?.(orig.id)} className="inline-flex items-center px-2 py-1 text-success">
          <PlayCircle className="w-4 h-4 mr-1" /> Run
        </button>
        <div className="relative group">
          <button className="inline-flex items-center px-2 py-1 text-muted-foreground hover:text-foreground">
            <MoreHorizontal className="w-4 h-4" />
          </button>
          <div className="absolute right-0 mt-2 hidden group-hover:block z-10 bg-white border border-border rounded-lg shadow-lg min-w-[180px]">
            <button
              onClick={() => onGenerateReport?.(orig.id, 'comprehensive')}
              className="w-full px-3 py-2 text-left text-sm hover:bg-muted/50 flex items-center gap-2"
            >
              <FileText className="w-4 h-4" /> Comprehensive Report
            </button>
            <button
              onClick={() => onGenerateReport?.(orig.id, 'summary')}
              className="w-full px-3 py-2 text-left text-sm hover:bg-muted/50 flex items-center gap-2"
            >
              <FileText className="w-4 h-4" /> Summary Report
            </button>
            <button
              onClick={() => onGenerateReport?.(orig.id, 'gaps_only')}
              className="w-full px-3 py-2 text-left text-sm hover:bg-muted/50 flex items-center gap-2"
            >
              <FileText className="w-4 h-4" /> Gaps Only
            </button>
            <button
              onClick={() => {
                const blob = new Blob([JSON.stringify(orig, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `assessment_${orig.company_name.replace(/\s+/g,'_')}.json`;
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
              }}
              className="w-full px-3 py-2 text-left text-sm hover:bg-muted/50 flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Export JSON
            </button>
          </div>
        </div>
      </div>
    )}},
  ];

  const rows = assessments.map(a => ({
    id: a.id,
    company: a.company_name,
    exit_type: a.exit_type,
    current_stage: a.current_stage,
    overall_score: a.overall_score,
    critical_gaps: a.critical_gaps,
    target_exit_date: a.target_exit_date,
    actions: a.id,
    _original: a,
  }));

  return (
    <CompactTable
      columns={columns}
      rows={rows}
      caption="Exit readiness assessments"
      ariaLabel="Exit readiness assessments table"
      className="mt-2"
    />
  );
}
