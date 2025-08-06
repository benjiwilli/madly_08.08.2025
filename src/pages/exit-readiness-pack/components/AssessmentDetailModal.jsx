import React from 'react';
import { X, Target, Clock, FileText, PlayCircle, Download } from 'lucide-react';
import { cn } from '../../../utils/cn';

function Section({ title, children }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-border dark:border-gray-700 p-4">
      <h4 className="text-sm font-semibold text-foreground dark:text-gray-100 mb-3">{title}</h4>
      {children}
    </div>
  );
}

function ScoreBar({ label, score }) {
  const color =
    score >= 80 ? 'bg-green-600' :
    score >= 60 ? 'bg-blue-600' :
    score >= 40 ? 'bg-yellow-600' : 'bg-red-600';
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="text-foreground dark:text-gray-300">{label}</span>
        <span className="font-medium text-foreground dark:text-gray-100">{score}%</span>
      </div>
      <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
        <div className={cn('h-2 rounded-full', color)} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

export default function AssessmentDetailModal({ assessment, isOpen, onClose, onRunAssessment, onGenerateReport }) {
  if (!isOpen || !assessment) return null;

  const cat = assessment;
  const daysToExit = assessment.getDaysToExit();

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(assessment, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assessment_${assessment.company_name.replace(/\s+/g,'_')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-5xl max-h-[85vh] overflow-auto rounded-xl bg-white dark:bg-gray-900 border border-border dark:border-gray-700 shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-border dark:border-gray-700">
          <div>
            <h3 className="text-lg font-semibold text-foreground dark:text-white">{assessment.company_name}</h3>
            <div className="text-xs text-muted-foreground dark:text-gray-400">
              {assessment.exit_type?.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())} • {assessment.current_stage?.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())}
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-gray-700">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Top summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Section title="Overall Readiness">
              <div className="text-3xl font-bold text-foreground dark:text-gray-100">{assessment.overall_score}%</div>
              <div className="text-sm text-muted-foreground dark:text-gray-400 mt-1">Last assessed: {assessment.last_assessment_date ? new Date(assessment.last_assessment_date).toLocaleString() : 'N/A'}</div>
            </Section>
            <Section title="Target Exit">
              <div className="flex items-center gap-2 text-foreground dark:text-gray-200">
                <Clock className="w-4 h-4" />
                {assessment.target_exit_date ? new Date(assessment.target_exit_date).toLocaleDateString() : 'Not set'}
              </div>
              <div className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
                {typeof daysToExit === 'number' ? `${daysToExit} days remaining` : 'Timeline TBD'}
              </div>
            </Section>
            <Section title="Quick Actions">
              <div className="flex flex-wrap gap-2">
                <button onClick={() => onRunAssessment?.(assessment.id)} className="inline-flex items-center px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">
                  <PlayCircle className="w-4 h-4 mr-1" /> Run Assessment
                </button>
                <button onClick={() => onGenerateReport?.(assessment.id, 'comprehensive')} className="inline-flex items-center px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
                  <FileText className="w-4 h-4 mr-1" /> Comprehensive
                </button>
                <button onClick={exportJson} className="inline-flex items-center px-3 py-2 rounded-lg border border-border dark:border-gray-600 text-foreground dark:text-gray-100">
                  <Download className="w-4 h-4 mr-1" /> Export JSON
                </button>
              </div>
            </Section>
          </div>

          {/* Scores */}
          <Section title="Category Scores">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ScoreBar label="Financial" score={assessment.financial_readiness?.score || 0} />
              <ScoreBar label="Operational" score={assessment.operational_readiness?.score || 0} />
              <ScoreBar label="Legal" score={assessment.legal_readiness?.score || 0} />
              <ScoreBar label="Commercial" score={assessment.commercial_readiness?.score || 0} />
              <ScoreBar label="Management" score={assessment.management_readiness?.score || 0} />
            </div>
          </Section>

          {/* Gaps and Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Section title={`Critical Gaps (${assessment.critical_gaps?.length || 0})`}>
              <ul className="space-y-2">
                {assessment.critical_gaps?.slice(0, 10).map((g, idx) => (
                  <li key={idx} className="text-sm text-foreground dark:text-gray-200">
                    <span className="font-medium">{g.category} — {g.area}</span>
                    <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400">{g.score}%</span>
                  </li>
                ))}
                {(!assessment.critical_gaps || assessment.critical_gaps.length === 0) && (
                  <li className="text-sm text-muted-foreground dark:text-gray-400">No critical gaps identified.</li>
                )}
              </ul>
            </Section>
            <Section title={`Top Recommendations (${assessment.recommendations?.length || 0})`}>
              <ol className="list-decimal list-inside space-y-2">
                {assessment.recommendations?.slice(0, 10).map((r, idx) => (
                  <li key={idx} className="text-sm text-foreground dark:text-gray-200">
                    <span className="font-medium">{r.category} — {r.area}:</span> {r.recommendation}
                    <span className={cn('ml-2 text-xs px-2 py-0.5 rounded-full', r.priority === 'high' ? 'bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400' : r.priority === 'medium' ? 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' : 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400')}>
                      {r.priority}
                    </span>
                  </li>
                ))}
                {(!assessment.recommendations || assessment.recommendations.length === 0) && (
                  <li className="text-sm text-muted-foreground dark:text-gray-400">No recommendations generated.</li>
                )}
              </ol>
            </Section>
          </div>

          {/* Timeline */}
          <Section title="Readiness Timeline">
            {assessment.getReadinessTimeline() ? (
              <div className="space-y-2">
                {assessment.getReadinessTimeline().milestones.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="text-sm text-foreground dark:text-gray-200">{m.stage}</div>
                    <div className="text-xs text-muted-foreground dark:text-gray-400">
                      {new Date(m.start_date).toLocaleDateString()} → {new Date(m.end_date).toLocaleDateString()} ({m.duration}d)
                    </div>
                  </div>
                ))}
                <div className="text-xs text-muted-foreground dark:text-gray-400">
                  Buffer: {assessment.getReadinessTimeline().buffer_time} days
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground dark:text-gray-400">Set a target exit date to view the projected timeline.</div>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}
