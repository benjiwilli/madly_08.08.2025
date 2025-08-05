// Filters and saved views for Portfolio Operations Hub
export const defaultFilterState = {
  text: '',
  stage: '',
  industry: '',
  performance: '',
  status: '',
  sort: { by: 'company_name', dir: 'asc' },
  selected: new Set(),
};

export function applyFilters(companies = [], f = defaultFilterState) {
  const text = (f.text||'').toLowerCase();
  const filtered = companies.filter(c => {
    const matchesText = !text || c.company_name?.toLowerCase().includes(text) || c.industry?.toLowerCase().includes(text) || c.sector?.toLowerCase().includes(text);
    const matchesStage = !f.stage || c.current_stage === f.stage;
    const matchesIndustry = !f.industry || c.industry === f.industry;
    const p = c.performance_score || 0;
    const matchesPerf = !f.performance ||
      (f.performance === 'excellent' && p >= 90) ||
      (f.performance === 'good' && p >= 75 && p < 90) ||
      (f.performance === 'average' && p >= 60 && p < 75) ||
      (f.performance === 'poor' && p < 60);
    return matchesText && matchesStage && matchesIndustry && matchesPerf;
  });
  const { by, dir } = f.sort || { by: 'company_name', dir: 'asc' };
  return filtered.sort((a,b)=>{
    const av = a[by]; const bv = b[by];
    const cmp = av > bv ? 1 : av < bv ? -1 : 0;
    return dir === 'desc' ? -cmp : cmp;
  });
}

export function persistView(key, state) { try { localStorage.setItem(`portfolio:view:${key}`, JSON.stringify(state)); } catch {} }
export function loadView(key, fallback) { try { const raw = localStorage.getItem(`portfolio:view:${key}`); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } }

export function toCSV(rows = [], headers) {
  const cols = headers || Object.keys(rows[0]||{});
  const escape = (v) => (`${v ?? ''}`.replaceAll('"', '""'));
  const lines = [cols.join(',')];
  rows.forEach(r => lines.push(cols.map(k => `"${escape(r[k])}"`).join(',')));
  return lines.join('\n');
}
