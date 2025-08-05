// Advanced filtering, sorting, and saved views for Integration tracker

export const defaultFilterState = {
  text: '',
  status: [], // ['in-progress','at-risk','completed', ...]
  owner: [],
  phase: [],
  priority: [],
  dateRange: { from: null, to: null },
  tags: [],
  sort: { by: 'endDate', dir: 'asc' },
  selected: new Set(),
};

export function applyFilters(milestones = [], filters = defaultFilterState) {
  const text = (filters.text || '').toLowerCase();
  return milestones.filter(m => {
    const matchesText = !text || m.title?.toLowerCase().includes(text) || m.description?.toLowerCase().includes(text);
    const matchesStatus = !filters.status?.length || filters.status.includes(m.status);
    const matchesOwner = !filters.owner?.length || filters.owner.includes(m.owner);
    const matchesPhase = !filters.phase?.length || filters.phase.includes(m.phase);
    const matchesPriority = !filters.priority?.length || filters.priority.includes(m.priority);

    let matchesDate = true;
    // Ensure date range handling comments are clear
    if (filters.dateRange?.from) {
      matchesDate = matchesDate && new Date(m.endDate) >= new Date(filters.dateRange.from);
    }
    if (filters.dateRange?.to) {
      matchesDate = matchesDate && new Date(m.endDate) <= new Date(filters.dateRange.to);
    }

    const matchesTags = !filters.tags?.length || (m.tags || []).some(t => filters.tags.includes(t));

    return matchesText && matchesStatus && matchesOwner && matchesPhase && matchesPriority && matchesDate && matchesTags;
  }).sort((a,b) => {
    const { by, dir } = filters.sort || { by: 'endDate', dir: 'asc' };
    const av = a[by];
    const bv = b[by];
    const cmp = (av > bv ? 1 : av < bv ? -1 : 0);
    return dir === 'desc' ? -cmp : cmp;
  });
}

export function persistView(key, state) {
  try { localStorage.setItem(`integration:view:${key}`, JSON.stringify(state)); } catch {}
}

export function loadView(key, fallback) {
  try {
    const raw = localStorage.getItem(`integration:view:${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

export function toCSV(rows = [], headers) {
  const cols = headers || Object.keys(rows[0]||{});
  const escape = (v) => (`${v ?? ''}`.replaceAll('"', '""'));
  const lines = [cols.join(',')];
  rows.forEach(r => lines.push(cols.map(k => `"${escape(r[k])}"`).join(',')));
  return lines.join('\n');
}
