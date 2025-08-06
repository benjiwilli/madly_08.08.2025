import React, { useMemo, useState } from 'react';
import { X, FileText, Download, Sparkles, Link as LinkIcon } from 'lucide-react';
import exitReadinessPackService from '../../../services/exitReadinessPackService';
import { cn } from '../../../utils/cn';

export default function CIMCreationModal({ isOpen, onClose, onSuccess, assessments = [] }) {
  const [form, setForm] = useState({
    company_name: '',
    company_id: '',
    template_type: 'standard',
    industry_focus: 'technology',
    assessment_id: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [lastDoc, setLastDoc] = useState(null);
  const [error, setError] = useState('');

  const companyOptions = useMemo(() => {
    return Array.from(new Set(assessments.map(a => a.company_name))).map(name => ({ label: name, value: name }));
  }, [assessments]);

  if (!isOpen) return null;

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (key === 'assessment_id') {
      const a = assessments.find(x => x.id === value);
      if (a) {
        setForm(prev => ({ ...prev, company_name: a.company_name, company_id: a.company_id }));
      }
    }
  };

  const downloadJson = (obj, filename) => {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      // create template
      const res = exitReadinessPackService.createCIMTemplate({
        company_name: form.company_name || 'Untitled Company',
        company_id: form.company_id || `comp_${Math.random().toString(36).slice(2,9)}`,
        template_type: form.template_type,
        industry_focus: form.industry_focus
      });
      if (!res.success) {
        setError(res.error || 'Failed to create CIM template');
        setSubmitting(false);
        return;
      }

      // generate content (optionally from assessment)
      const assessment = assessments.find(a => a.id === form.assessment_id);
      const gen = exitReadinessPackService.generateCIM(res.data.id, 
        assessment ? { revenue_2023: 25000000, revenue_2024: 29500000 } : {},
        assessment ? { industry: 'technology', primary_market: 'North America' } : {}
      );
      if (!gen.success) {
        setError(gen.error || 'Failed to generate CIM');
        setSubmitting(false);
        return;
      }

      // export JSON artifact for download preview
      const exp = exitReadinessPackService.exportCIM(res.data.id, 'json');
      if (exp.success) {
        setLastDoc(exp.document);
      }

      onSuccess?.();
    } catch (err) {
      setError(err.message || 'Failed to create CIM');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-gray-800 border border-border dark:border-gray-700 shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-border dark:border-gray-700">
          <h3 className="text-lg font-semibold text-foreground dark:text-white">New CIM</h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-gray-700">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="p-4 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-destructive/5 text-destructive border border-destructive/20 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">Link Assessment (optional)</label>
              <select
                value={form.assessment_id}
                onChange={(e) => handleChange('assessment_id', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">No link</option>
                {assessments.map(a => (
                  <option key={a.id} value={a.id}>{a.company_name} — {a.id}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">Company</label>
              <input
                type="text"
                value={form.company_name}
                onChange={(e) => handleChange('company_name', e.target.value)}
                placeholder="e.g., GrowthSoft Inc"
                className="w-full px-3 py-2 rounded-lg border border-border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">Template</label>
              <select
                value={form.template_type}
                onChange={(e) => handleChange('template_type', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="standard">Standard</option>
                <option value="technology_standard">Technology</option>
                <option value="growth_company">Growth Company</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">Industry Focus</label>
              <select
                value={form.industry_focus}
                onChange={(e) => handleChange('industry_focus', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="technology">Technology</option>
                <option value="saas">SaaS</option>
                <option value="consumer">Consumer</option>
                <option value="industrial">Industrial</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="text-sm text-muted-foreground dark:text-gray-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Auto-generates all core sections
            </div>
            <div className="flex items-center gap-2">
              {lastDoc && (
                <button
                  type="button"
                  onClick={() => downloadJson(lastDoc, `CIM_${(form.company_name || 'Company').replace(/\s+/g,'_')}.json`)}
                  className="inline-flex items-center px-3 py-2 rounded-lg border border-border dark:border-gray-600 text-foreground dark:text-gray-100"
                >
                  <Download className="w-4 h-4 mr-2" /> Download JSON
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className={cn(
                  'inline-flex items-center px-4 py-2 rounded-lg text-white bg-purple-600 hover:bg-purple-700',
                  submitting && 'opacity-70 cursor-not-allowed'
                )}
              >
                <FileText className="w-4 h-4 mr-2" />
                {submitting ? 'Generating…' : 'Generate CIM'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
