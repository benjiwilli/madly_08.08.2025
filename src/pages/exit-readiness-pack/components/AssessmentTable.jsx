import React from 'react';
import { Eye, PlayCircle, Download, MoreHorizontal, FileText } from 'lucide-react';
import { EXIT_TYPES, EXIT_STAGES } from '../../../models/ExitReadinessModels';
import { cn } from '../../../utils/cn';

function getReadinessBadge(score) {
  let clr = 'bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400';
  if (score >= 80) clr = 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
  else if (score >= 60) clr = 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
  else if (score >= 40) clr = 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
  return (
    <span className={cn('px-2 py-1 rounded-full text-xs font-medium', clr)}>
      {score}%
    </span>
  );
}

export default function AssessmentTable({ assessments = [], onView, onRun, onGenerateReport }) {
  return (
    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
      <thead className="bg-muted/50 dark:bg-gray-900/40">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-gray-300 uppercase tracking-wider">Company</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-gray-300 uppercase tracking-wider">Exit Type</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-gray-300 uppercase tracking-wider">Stage</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-gray-300 uppercase tracking-wider">Readiness</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-gray-300 uppercase tracking-wider">Critical Gaps</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground dark:text-gray-300 uppercase tracking-wider">Target Exit</th>
          <th className="px-6 py-3" />
        </tr>
      </thead>
      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
        {assessments.map(a => (
          <tr key={a.id} className="hover:bg-muted/50 dark:hover:bg-gray-700/40">
            <td className="px-6 py-3">
              <div className="text-sm font-medium text-foreground dark:text-gray-100">{a.company_name}</div>
              <div className="text-xs text-muted-foreground dark:text-gray-400">ID: {a.id}</div>
            </td>
            <td className="px-6 py-3 text-sm text-foreground dark:text-gray-200">
              {a.exit_type?.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())}
            </td>
            <td className="px-6 py-3 text-sm text-foreground dark:text-gray-200">
              {a.current_stage?.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())}
            </td>
            <td className="px-6 py-3">
              {getReadinessBadge(a.overall_score || 0)}
            </td>
            <td className="px-6 py-3 text-sm text-foreground dark:text-gray-200">
              {a.critical_gaps?.length ?? 0}
            </td>
            <td className="px-6 py-3 text-sm text-foreground dark:text-gray-200">
              {a.target_exit_date ? new Date(a.target_exit_date).toLocaleDateString() : '—'}
            </td>
            <td className="px-6 py-3">
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={() => onView?.(a)}
                  className="inline-flex items-center px-2 py-1 text-primary dark:text-indigo-400 hover:text-indigo-800"
                >
                  <Eye className="w-4 h-4 mr-1" /> View
                </button>
                <button
                  onClick={() => onRun?.(a.id)}
                  className="inline-flex items-center px-2 py-1 text-success dark:text-green-400 hover:text-green-800"
                >
                  <PlayCircle className="w-4 h-4 mr-1" /> Run
                </button>
                <div className="relative group">
                  <button className="inline-flex items-center px-2 py-1 text-muted-foreground dark:text-gray-300 hover:text-foreground">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  <div className="absolute right-0 mt-2 hidden group-hover:block z-10 bg-white dark:bg-gray-800 border border-border dark:border-gray-700 rounded-lg shadow-lg min-w-[180px]">
                    <button
                      onClick={() => onGenerateReport?.(a.id, 'comprehensive')}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-muted/50 dark:hover:bg-gray-700 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" /> Comprehensive Report
                    </button>
                    <button
                      onClick={() => onGenerateReport?.(a.id, 'summary')}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-muted/50 dark:hover:bg-gray-700 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" /> Summary Report
                    </button>
                    <button
                      onClick={() => onGenerateReport?.(a.id, 'gaps_only')}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-muted/50 dark:hover:bg-gray-700 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" /> Gaps Only
                    </button>
                    <button
                      onClick={() => {
                        const blob = new Blob([JSON.stringify(a, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = `assessment_${a.company_name.replace(/\s+/g,'_')}.json`;
                        document.body.appendChild(link);
                        link.click();
                        link.remove();
                        URL.revokeObjectURL(url);
                      }}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-muted/50 dark:hover:bg-gray-700 flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" /> Export JSON
                    </button>
                  </div>
                </div>
              </div>
            </td>
          </tr>
        ))}
        {assessments.length === 0 && (
          <tr>
            <td colSpan={7} className="px-6 py-6 text-center text-sm text-muted-foreground dark:text-gray-400">
              No assessments
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
